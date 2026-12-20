import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  createMeetingRecord,
  createPropertyRecord,
  createPublicInquiry,
  deletePropertyRecord,
  getAdminDashboardData,
  getPublicBootstrapData,
  markAllNotificationsRead,
  markNotificationRead,
  recomputeAllMatches,
  triggerLeadVoiceCall,
  updateLeadRecord,
  updateMatchStatus,
  updateMeetingRecord,
  updatePropertyRecord,
  updateReviewRecord,
  updateSiteSettings,
  updateVoiceAgentConfig,
} from './src/db/repository.ts';
import { getVapiServerReadiness } from './src/services/vapiServerService.ts';
import { validateLeadSubmission } from './src/utils/brokerageLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'meridian-estates-api' });
  });

  // Public Bootstrap Endpoint (strictly sanitized — never exposes private seller info or addresses)
  app.get('/api/public/bootstrap', async (_req, res) => {
    try {
      const data = await getPublicBootstrapData();
      res.json(data);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to load properties';
      res.status(500).json({ error: message });
    }
  });

  // Public Buyer/Seller/Contact Inquiry Submission
  app.post('/api/public/inquiries', async (req, res) => {
    try {
      const body = req.body ?? {};
      const validation = validateLeadSubmission({
        leadType: body.leadType === 'Seller' ? 'Seller' : 'Buyer',
        fullName: String(body.fullName ?? ''),
        phone: String(body.phone ?? ''),
        email: String(body.email ?? ''),
        sourceChannel:
          body.sourceChannel === 'AI Voice Call' || body.sourceChannel === 'WhatsApp'
            ? body.sourceChannel
            : 'Online Form',
        intent:
          body.intent === 'Rent' || body.intent === 'Sell' || body.intent === 'Lease Out'
            ? body.intent
            : 'Buy',
        preferredPropertyType: String(body.preferredPropertyType ?? 'Villa'),
        preferredArea: String(body.preferredArea ?? ''),
        budgetMin: Number(body.budgetMin ?? 0),
        budgetMax: Number(body.budgetMax ?? 0),
        minBedrooms: Number(body.minBedrooms ?? 0),
        furnishingPreference: String(body.furnishingPreference ?? 'Any'),
        extractedRequirements: String(body.extractedRequirements ?? ''),
      });

      if (!validation.valid) {
        return res.status(400).json({ error: 'Validation failed', errors: validation.errors });
      }

      const result = await createPublicInquiry({
        leadType: body.leadType === 'Seller' ? 'Seller' : 'Buyer',
        fullName: String(body.fullName),
        phone: String(body.phone),
        email: String(body.email),
        sourceChannel:
          body.sourceChannel === 'AI Voice Call' || body.sourceChannel === 'WhatsApp'
            ? body.sourceChannel
            : 'Online Form',
        intent:
          body.intent === 'Rent' || body.intent === 'Sell' || body.intent === 'Lease Out'
            ? body.intent
            : 'Buy',
        preferredPropertyType: String(body.preferredPropertyType ?? 'Any'),
        preferredArea: String(body.preferredArea),
        budgetMin: Math.max(0, Number(body.budgetMin) || 0),
        budgetMax: Math.max(0, Number(body.budgetMax) || 0),
        minBedrooms: Math.max(0, Number(body.minBedrooms) || 0),
        furnishingPreference: String(body.furnishingPreference ?? 'Any'),
        extractedRequirements: String(body.extractedRequirements),
      });

      res.status(201).json({
        success: true,
        inquiry: result,
        message: 'Your property requirement has been logged and queued for intelligent matching.',
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to submit inquiry';
      res.status(500).json({ error: message });
    }
  });

  // Optional Vapi integration readiness check (boolean flags only, never requires credentials to run)
  app.get('/api/vapi/status', (_req, res) => {
    res.json(getVapiServerReadiness());
  });

  // Outbound Voice AI Webhook (Replaces n8n + Airtable sync with direct PostgreSQL ingestion)
  app.post('/api/webhooks/vapi', async (req, res) => {
    try {
      const configuredSecret = process.env.VAPI_WEBHOOK_SECRET?.trim();
      if (!configuredSecret) {
        return res.status(503).json({
          error: 'Vapi webhook integration is not configured yet. Set VAPI_WEBHOOK_SECRET when ready.',
        });
      }

      const providedSecret = String(req.headers['x-vapi-secret'] ?? '');
      const a = Buffer.from(configuredSecret);
      const b = Buffer.from(providedSecret);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(401).json({ error: 'Unauthorized webhook signature' });
      }

      const payload = req.body ?? {};
      const leadId = Number(payload.leadId);
      if (!Number.isInteger(leadId) || leadId <= 0) {
        return res.status(400).json({ error: 'Valid numeric leadId is required' });
      }

      const updated = await updateLeadRecord(leadId, {
        callStatus: String(payload.callStatus || 'Completed') as 'Completed',
        callDurationSec: Math.max(0, Number(payload.durationSec) || 0),
        aiTranscript: String(payload.transcript || ''),
        extractedRequirements: payload.summary ? String(payload.summary) : undefined,
      });

      if (!updated) {
        return res.status(404).json({ error: 'Lead not found' });
      }

      res.json({ success: true, leadId: updated.id });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Webhook processing failed';
      res.status(500).json({ error: message });
    }
  });

  // Protected Admin Endpoints (Firebase Auth verified)
  app.get('/api/admin/dashboard', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(
          req.user.uid,
          req.user.email || 'admin@meridianestates.com',
          typeof req.user.name === 'string' ? req.user.name : undefined
        );
      }
      const data = await getAdminDashboardData();
      res.json(data);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load admin workspace';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/properties', requireAuth, async (req, res) => {
    try {
      const body = req.body ?? {};
      if (!body.title || !body.area || !body.privateAddress || !body.sellerName || !body.sellerPhone) {
        return res.status(400).json({ error: 'Title, area, private address, and seller contact are required.' });
      }
      const created = await createPropertyRecord({
        title: String(body.title),
        listingType: body.listingType === 'Rent' ? 'Rent' : 'Buy',
        propertyType: body.propertyType || 'Villa',
        price: Math.max(0, Number(body.price) || 0),
        area: String(body.area),
        privateAddress: String(body.privateAddress),
        sellerName: String(body.sellerName),
        sellerPhone: String(body.sellerPhone),
        sizeSqft: Math.max(0, Number(body.sizeSqft) || 1200),
        bedrooms: Math.max(0, Number(body.bedrooms) || 0),
        bathrooms: Math.max(0, Number(body.bathrooms) || 1),
        furnishing: body.furnishing || 'Furnished',
        amenities: Array.isArray(body.amenities) ? body.amenities.map(String) : [],
        description: String(body.description || ''),
        imageUrl: String(body.imageUrl || '/src/assets/images/property_villa_1796565926733.jpg'),
        gallery: Array.isArray(body.gallery) && body.gallery.length > 0
          ? body.gallery.map(String)
          : [String(body.imageUrl || '/src/assets/images/property_villa_1796565926733.jpg')],
        status: body.status || 'Available',
        isVerified: Boolean(body.isVerified),
        isFeatured: Boolean(body.isFeatured),
      });
      res.status(201).json(created);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create property';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/properties/:id', requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid property ID' });

      const body = req.body ?? {};
      const updates: Record<string, unknown> = {};
      if (typeof body.title === 'string' && body.title.trim()) updates.title = body.title.trim();
      if (body.listingType === 'Buy' || body.listingType === 'Rent') updates.listingType = body.listingType;
      if (typeof body.propertyType === 'string' && body.propertyType.trim()) updates.propertyType = body.propertyType.trim();
      if (body.price !== undefined) updates.price = Math.max(0, Number(body.price) || 0);
      if (typeof body.area === 'string' && body.area.trim()) updates.area = body.area.trim();
      if (typeof body.privateAddress === 'string' && body.privateAddress.trim()) updates.privateAddress = body.privateAddress.trim();
      if (typeof body.sellerName === 'string' && body.sellerName.trim()) updates.sellerName = body.sellerName.trim();
      if (typeof body.sellerPhone === 'string' && body.sellerPhone.trim()) updates.sellerPhone = body.sellerPhone.trim();
      if (body.sizeSqft !== undefined) updates.sizeSqft = Math.max(0, Number(body.sizeSqft) || 0);
      if (body.bedrooms !== undefined) updates.bedrooms = Math.max(0, Number(body.bedrooms) || 0);
      if (body.bathrooms !== undefined) updates.bathrooms = Math.max(0, Number(body.bathrooms) || 0);
      if (typeof body.furnishing === 'string') updates.furnishing = body.furnishing;
      if (Array.isArray(body.amenities)) updates.amenities = body.amenities.map(String);
      if (typeof body.description === 'string') updates.description = body.description;
      if (typeof body.imageUrl === 'string' && body.imageUrl.trim()) updates.imageUrl = body.imageUrl.trim();
      if (Array.isArray(body.gallery)) updates.gallery = body.gallery.map(String);
      if (typeof body.status === 'string') updates.status = body.status;
      if (typeof body.isVerified === 'boolean') updates.isVerified = body.isVerified;
      if (typeof body.isFeatured === 'boolean') updates.isFeatured = body.isFeatured;

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No valid property fields provided for update' });
      }

      const updated = await updatePropertyRecord(id, updates);
      if (!updated) return res.status(404).json({ error: 'Property not found' });
      res.json(updated);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update property';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/admin/properties/:id', requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid property ID' });
      const deleted = await deletePropertyRecord(id);
      if (!deleted) return res.status(404).json({ error: 'Property not found' });
      res.json({ deleted: true, id });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete property';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/leads/:id', requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid lead ID' });

      const body = req.body ?? {};
      const updates: Record<string, unknown> = {};
      if (typeof body.status === 'string') updates.status = body.status;
      if (typeof body.callStatus === 'string') updates.callStatus = body.callStatus;
      if (typeof body.preferredArea === 'string') updates.preferredArea = body.preferredArea.trim();
      if (typeof body.extractedRequirements === 'string') updates.extractedRequirements = body.extractedRequirements.trim();
      if (typeof body.notes === 'string') updates.notes = body.notes;
      if (typeof body.preferredPropertyType === 'string') updates.preferredPropertyType = body.preferredPropertyType;
      if (body.budgetMax !== undefined) updates.budgetMax = Math.max(0, Number(body.budgetMax) || 0);

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No valid lead fields provided for update' });
      }

      const updated = await updateLeadRecord(id, updates);
      if (!updated) return res.status(404).json({ error: 'Lead not found' });
      res.json(updated);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update lead';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/leads/:id/trigger-call', requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid lead ID' });
      const result = await triggerLeadVoiceCall(id);
      if (!result) return res.status(404).json({ error: 'Lead not found' });
      res.json(result);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to queue voice call';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/matches/recompute', requireAuth, async (_req, res) => {
    try {
      const matches = await recomputeAllMatches();
      res.json(matches);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to recompute matches';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/matches/:id', requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid match ID' });
      const status = req.body?.status === 'Dismissed' ? 'Dismissed' : 'Shortlisted';
      const updated = await updateMatchStatus(id, status);
      if (!updated) return res.status(404).json({ error: 'Match not found' });
      res.json(updated);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update match';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/meetings', requireAuth, async (req, res) => {
    try {
      const body = req.body ?? {};
      if (!body.title || !body.participantName || !body.scheduledDate || !body.scheduledTime) {
        return res.status(400).json({ error: 'Meeting title, participant, date, and time are required.' });
      }
      const created = await createMeetingRecord({
        title: String(body.title).trim(),
        meetingType: body.meetingType || 'Buyer Viewing',
        leadId: body.leadId ? Number(body.leadId) : null,
        propertyId: body.propertyId ? Number(body.propertyId) : null,
        participantName: String(body.participantName).trim(),
        scheduledDate: String(body.scheduledDate).trim(),
        scheduledTime: String(body.scheduledTime).trim(),
        status: body.status || 'Confirmed',
        notes: String(body.notes || ''),
      });
      res.status(201).json(created);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create meeting';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/meetings/:id', requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid meeting ID' });

      const body = req.body ?? {};
      const updates: Record<string, unknown> = {};
      if (typeof body.status === 'string') updates.status = body.status;
      if (typeof body.scheduledDate === 'string') updates.scheduledDate = body.scheduledDate.trim();
      if (typeof body.scheduledTime === 'string') updates.scheduledTime = body.scheduledTime.trim();
      if (typeof body.notes === 'string') updates.notes = body.notes;
      if (typeof body.title === 'string' && body.title.trim()) updates.title = body.title.trim();

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No valid meeting fields provided for update' });
      }

      const updated = await updateMeetingRecord(id, updates);
      if (!updated) return res.status(404).json({ error: 'Meeting not found' });
      res.json(updated);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update meeting';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/voice-agent', requireAuth, async (req, res) => {
    try {
      const body = req.body ?? {};
      const updates: Record<string, unknown> = {};
      if (typeof body.agentName === 'string' && body.agentName.trim()) updates.agentName = body.agentName.trim();
      if (typeof body.voiceProvider === 'string') updates.voiceProvider = body.voiceProvider;
      if (typeof body.voiceId === 'string') updates.voiceId = body.voiceId.trim();
      if (typeof body.phoneNumber === 'string') updates.phoneNumber = body.phoneNumber.trim();
      if (typeof body.systemPrompt === 'string') updates.systemPrompt = body.systemPrompt;
      if (typeof body.firstMessage === 'string') updates.firstMessage = body.firstMessage;
      if (Array.isArray(body.qualificationQuestions)) updates.qualificationQuestions = body.qualificationQuestions.map(String);
      if (typeof body.autoDialEnabled === 'boolean') updates.autoDialEnabled = body.autoDialEnabled;
      if (body.maxCallDurationSec !== undefined) updates.maxCallDurationSec = Math.max(60, Number(body.maxCallDurationSec) || 420);
      if (typeof body.workingHoursStart === 'string') updates.workingHoursStart = body.workingHoursStart;
      if (typeof body.workingHoursEnd === 'string') updates.workingHoursEnd = body.workingHoursEnd;
      if (typeof body.calendlyOrBookingUrl === 'string') updates.calendlyOrBookingUrl = body.calendlyOrBookingUrl;
      if (typeof body.whatsappFollowupEnabled === 'boolean') updates.whatsappFollowupEnabled = body.whatsappFollowupEnabled;
      if (typeof body.emailFollowupEnabled === 'boolean') updates.emailFollowupEnabled = body.emailFollowupEnabled;

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No valid voice agent fields provided for update' });
      }

      const updated = await updateVoiceAgentConfig(updates);
      res.json(updated);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to save voice agent configuration';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/reviews/:id', requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid review ID' });
      const updated = await updateReviewRecord(id, Boolean(req.body?.isPublished));
      if (!updated) return res.status(404).json({ error: 'Review not found' });
      res.json(updated);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update review';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/notifications/read-all', requireAuth, async (_req, res) => {
    try {
      const list = await markAllNotificationsRead();
      res.json(list);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to mark notifications read';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/notifications/:id', requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid notification ID' });
      const updated = await markNotificationRead(id, Boolean(req.body?.isRead));
      if (!updated) return res.status(404).json({ error: 'Notification not found' });
      res.json(updated);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update notification';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/settings', requireAuth, async (req, res) => {
    try {
      const body = req.body ?? {};
      const updates: Record<string, unknown> = {};
      if (typeof body.activeTheme === 'string') updates.activeTheme = body.activeTheme;
      if (typeof body.companyName === 'string' && body.companyName.trim()) updates.companyName = body.companyName.trim();
      if (typeof body.supportPhone === 'string') updates.supportPhone = body.supportPhone.trim();
      if (typeof body.whatsappNumber === 'string') updates.whatsappNumber = body.whatsappNumber.trim();
      if (typeof body.supportEmail === 'string') updates.supportEmail = body.supportEmail.trim();
      if (typeof body.officeLocation === 'string') updates.officeLocation = body.officeLocation.trim();
      if (typeof body.businessHours === 'string') updates.businessHours = body.businessHours.trim();

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No valid settings fields provided for update' });
      }

      const updated = await updateSiteSettings(updates);
      res.json(updated);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update settings';
      res.status(500).json({ error: message });
    }
  });

  // Vite middleware in dev, static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian Estates server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
