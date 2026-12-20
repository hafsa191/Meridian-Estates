import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  activityHistory,
  aiMatches,
  leads,
  meetings,
  notifications,
  properties,
  reviews,
  siteSettings,
  voiceAgentConfig,
} from './schema.ts';
import {
  SEED_ACTIVITY,
  SEED_LEADS,
  SEED_MEETINGS,
  SEED_NOTIFICATIONS,
  SEED_PROPERTIES,
  SEED_REVIEWS,
  SEED_SITE_SETTINGS,
  SEED_VOICE_AGENT_CONFIG,
} from '../data/seedData.ts';
import {
  computePropertyMatchScore,
  sanitizePropertyForPublic,
} from '../utils/brokerageLogic.ts';
import { dispatchOutboundVapiCall } from '../services/vapiServerService.ts';
import type {
  AdminProperty,
  LeadRecord,
  PublicProperty,
  SiteSettings,
  VoiceAgentConfig,
} from '../types/brokerage.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const existingProps = await db.select({ id: properties.id }).from(properties).limit(1);
      if (existingProps.length === 0) {
        const insertedProps = await db
          .insert(properties)
          .values(SEED_PROPERTIES)
          .returning();

        const insertedLeads = await db.insert(leads).values(SEED_LEADS).returning();

        // Generate initial AI matches for buyer leads against available properties
        const matchRows: Array<{
          leadId: number;
          propertyId: number;
          matchScore: number;
          matchReason: string;
          status: string;
        }> = [];

        for (const lead of insertedLeads) {
          if (lead.leadType !== 'Buyer') continue;
          for (const prop of insertedProps) {
            if (prop.status !== 'Available') continue;
            const { score, reasons } = computePropertyMatchScore(
              {
                intent: lead.intent as LeadRecord['intent'],
                preferredPropertyType: lead.preferredPropertyType,
                preferredArea: lead.preferredArea,
                budgetMin: lead.budgetMin,
                budgetMax: lead.budgetMax,
                minBedrooms: lead.minBedrooms,
                furnishingPreference: lead.furnishingPreference,
              },
              {
                listingType: prop.listingType as PublicProperty['listingType'],
                propertyType: prop.propertyType as PublicProperty['propertyType'],
                area: prop.area,
                price: prop.price,
                bedrooms: prop.bedrooms,
                furnishing: prop.furnishing as PublicProperty['furnishing'],
                status: prop.status as PublicProperty['status'],
                isVerified: prop.isVerified,
              }
            );
            if (score >= 55) {
              matchRows.push({
                leadId: lead.id,
                propertyId: prop.id,
                matchScore: score,
                matchReason: reasons.join(' · ') || 'Criteria alignment',
                status: score >= 85 ? 'Shortlisted' : 'Suggested',
              });
            }
          }
        }

        if (matchRows.length > 0) {
          await db.insert(aiMatches).values(matchRows);
        }

        // Remap seed meetings to inserted lead/property IDs safely
        const mappedMeetings = SEED_MEETINGS.map((m, idx) => ({
          ...m,
          leadId: insertedLeads[idx]?.id ?? null,
          propertyId: insertedProps[idx]?.id ?? null,
        }));
        await db.insert(meetings).values(mappedMeetings);
        await db.insert(reviews).values(SEED_REVIEWS);
        await db.insert(notifications).values(SEED_NOTIFICATIONS);
        await db.insert(activityHistory).values(SEED_ACTIVITY);
      }

      const existingVoice = await db
        .select({ id: voiceAgentConfig.id })
        .from(voiceAgentConfig)
        .limit(1);
      if (existingVoice.length === 0) {
        await db.insert(voiceAgentConfig).values(SEED_VOICE_AGENT_CONFIG);
      }

      const existingSettings = await db
        .select({ id: siteSettings.id })
        .from(siteSettings)
        .limit(1);
      if (existingSettings.length === 0) {
        await db.insert(siteSettings).values(SEED_SITE_SETTINGS);
      }
    } catch (error) {
      seedPromise = null;
      console.error('Database seed failed:', error);
      throw new Error('Database initialization failed.', { cause: error });
    }
  })();

  return seedPromise;
}

export async function getPublicBootstrapData() {
  try {
    await ensureSeeded();

    // Select ONLY public-safe columns—never query area, privateAddress, sellerName, or sellerPhone for public API
    const allProps = await db
      .select({
        id: properties.id,
        title: properties.title,
        listingType: properties.listingType,
        propertyType: properties.propertyType,
        price: properties.price,
        sizeSqft: properties.sizeSqft,
        bedrooms: properties.bedrooms,
        bathrooms: properties.bathrooms,
        furnishing: properties.furnishing,
        amenities: properties.amenities,
        description: properties.description,
        imageUrl: properties.imageUrl,
        gallery: properties.gallery,
        status: properties.status,
        isVerified: properties.isVerified,
        isFeatured: properties.isFeatured,
      })
      .from(properties)
      .orderBy(desc(properties.isFeatured), desc(properties.id));

    const verifiedAvailableProps = allProps
      .filter((p) => p.isVerified && p.status === 'Available')
      .map((p) => sanitizePropertyForPublic({ ...p, area: '' } as PublicProperty));

    const publishedReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.isPublished, true))
      .orderBy(desc(reviews.id));

    const settingsRows = await db.select().from(siteSettings).limit(1);
    const matchesRows = await db.select({ id: aiMatches.id }).from(aiMatches);
    const leadsRows = await db.select({ id: leads.id }).from(leads);

    const soldCount = allProps.filter((p) => p.status === 'Sold').length;
    const rentedCount = allProps.filter((p) => p.status === 'Rented').length;

    return {
      properties: verifiedAvailableProps,
      reviews: publishedReviews,
      settings: (settingsRows[0] ?? { id: 1, ...SEED_SITE_SETTINGS }) as SiteSettings,
      stats: {
        propertiesListed: 142 + allProps.length,
        propertiesSold: 64 + soldCount,
        propertiesRented: 88 + rentedCount,
        clientsServed: 310 + leadsRows.length,
        successfulMatches: 194 + matchesRows.length,
      },
    };
  } catch (error) {
    console.error('Database query failed in getPublicBootstrapData:', error);
    throw new Error('Unable to load brokerage listings.', { cause: error });
  }
}

export async function createPublicInquiry(payload: {
  leadType: 'Buyer' | 'Seller';
  fullName: string;
  phone: string;
  email: string;
  sourceChannel: 'AI Voice Call' | 'WhatsApp' | 'Online Form';
  intent: 'Buy' | 'Rent' | 'Sell' | 'Lease Out';
  preferredPropertyType: string;
  preferredArea: string;
  budgetMin: number;
  budgetMax: number;
  minBedrooms: number;
  furnishingPreference: string;
  extractedRequirements: string;
}) {
  try {
    await ensureSeeded();

    const [createdLead] = await db
      .insert(leads)
      .values({
        leadType: payload.leadType,
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        sourceChannel: payload.sourceChannel,
        status: 'Pending',
        callStatus: payload.sourceChannel === 'AI Voice Call' ? 'Queued' : 'Callback Requested',
        callDurationSec: 0,
        intent: payload.intent,
        preferredPropertyType: payload.preferredPropertyType || 'Any',
        preferredArea: payload.preferredArea.trim(),
        budgetMin: payload.budgetMin || 0,
        budgetMax: payload.budgetMax || 0,
        minBedrooms: payload.minBedrooms || 0,
        furnishingPreference: payload.furnishingPreference || 'Any',
        extractedRequirements: payload.extractedRequirements.trim(),
        aiTranscript:
          payload.sourceChannel === 'AI Voice Call'
            ? 'Outbound AI voice qualification call queued in PostgreSQL pipeline.'
            : '',
        notes: 'Submitted via Meridian Estates public portal.',
      })
      .returning();

    if (createdLead.leadType === 'Buyer') {
      await recomputeMatchesForLead(createdLead.id);
    }

    await db.insert(notifications).values({
      category: 'Lead',
      title: `New ${createdLead.leadType} Inquiry (${createdLead.sourceChannel})`,
      message: `${createdLead.fullName} submitted a ${createdLead.intent.toLowerCase()} requirement for ${createdLead.preferredArea}.`,
      isRead: false,
    });

    await db.insert(activityHistory).values({
      actor: 'Public Portal',
      action: `Created ${createdLead.leadType.toLowerCase()} inquiry via ${createdLead.sourceChannel}`,
      entityType: 'Lead',
      entityLabel: createdLead.fullName,
    });

    return {
      id: createdLead.id,
      status: createdLead.status,
      sourceChannel: createdLead.sourceChannel,
    };
  } catch (error) {
    console.error('Database query failed in createPublicInquiry:', error);
    throw new Error('Unable to record your inquiry right now.', { cause: error });
  }
}

export async function recomputeMatchesForLead(leadId: number) {
  try {
    const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1);
    if (!lead || lead.leadType !== 'Buyer') return [];

    const allProps = await db.select().from(properties);
    await db.delete(aiMatches).where(eq(aiMatches.leadId, leadId));

    const candidates = allProps
      .filter((p) => p.status === 'Available')
      .map((prop) => {
        const { score, reasons } = computePropertyMatchScore(
          {
            intent: lead.intent as LeadRecord['intent'],
            preferredPropertyType: lead.preferredPropertyType,
            preferredArea: lead.preferredArea,
            budgetMin: lead.budgetMin,
            budgetMax: lead.budgetMax,
            minBedrooms: lead.minBedrooms,
            furnishingPreference: lead.furnishingPreference,
          },
          {
            listingType: prop.listingType as PublicProperty['listingType'],
            propertyType: prop.propertyType as PublicProperty['propertyType'],
            area: prop.area,
            price: prop.price,
            bedrooms: prop.bedrooms,
            furnishing: prop.furnishing as PublicProperty['furnishing'],
            status: prop.status as PublicProperty['status'],
            isVerified: prop.isVerified,
          }
        );
        return {
          leadId,
          propertyId: prop.id,
          matchScore: score,
          matchReason: reasons.join(' · ') || 'General availability match',
          status: score >= 85 ? 'Shortlisted' : 'Suggested',
        };
      })
      .filter((c) => c.matchScore >= 45)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 5);

    if (candidates.length === 0) return [];
    return await db.insert(aiMatches).values(candidates).returning();
  } catch (error) {
    console.error('Database query failed in recomputeMatchesForLead:', error);
    throw new Error('Failed to recompute property matches.', { cause: error });
  }
}

export async function recomputeAllMatches() {
  try {
    const buyerLeads = await db.select().from(leads).where(eq(leads.leadType, 'Buyer'));
    for (const lead of buyerLeads) {
      await recomputeMatchesForLead(lead.id);
    }
    await db.insert(activityHistory).values({
      actor: 'Matching Engine',
      action: 'Recomputed AI property compatibility scores across all buyer leads',
      entityType: 'Matching',
      entityLabel: `${buyerLeads.length} Buyer Profiles`,
    });
    return await db.select().from(aiMatches).orderBy(desc(aiMatches.matchScore));
  } catch (error) {
    console.error('Database query failed in recomputeAllMatches:', error);
    throw new Error('Failed to recompute AI matches.', { cause: error });
  }
}

export async function getAdminDashboardData() {
  try {
    await ensureSeeded();

    const [
      allProps,
      allLeads,
      allMatches,
      allMeetings,
      voiceConfigRows,
      allReviews,
      allNotifications,
      allHistory,
      settingsRows,
    ] = await Promise.all([
      db.select().from(properties).orderBy(desc(properties.id)),
      db.select().from(leads).orderBy(desc(leads.id)),
      db.select().from(aiMatches).orderBy(desc(aiMatches.matchScore)),
      db.select().from(meetings).orderBy(meetings.scheduledDate, meetings.scheduledTime),
      db.select().from(voiceAgentConfig).limit(1),
      db.select().from(reviews).orderBy(desc(reviews.id)),
      db.select().from(notifications).orderBy(desc(notifications.id)),
      db.select().from(activityHistory).orderBy(desc(activityHistory.id)).limit(40),
      db.select().from(siteSettings).limit(1),
    ]);

    return {
      properties: allProps as AdminProperty[],
      leads: allLeads as LeadRecord[],
      matches: allMatches,
      meetings: allMeetings,
      voiceAgentConfig: voiceConfigRows[0] as VoiceAgentConfig,
      reviews: allReviews,
      notifications: allNotifications,
      history: allHistory,
      settings: settingsRows[0] as SiteSettings,
    };
  } catch (error) {
    console.error('Database query failed in getAdminDashboardData:', error);
    throw new Error('Failed to load Admin Dashboard data.', { cause: error });
  }
}

export async function createPropertyRecord(data: Omit<AdminProperty, 'id' | 'createdAt'>) {
  try {
    const [created] = await db.insert(properties).values(data).returning();
    await db.insert(activityHistory).values({
      actor: 'Brokerage Admin',
      action: 'Added new property listing',
      entityType: 'Property',
      entityLabel: created.title,
    });
    return created;
  } catch (error) {
    console.error('Database query failed in createPropertyRecord:', error);
    throw new Error('Failed to create property listing.', { cause: error });
  }
}

export async function updatePropertyRecord(
  id: number,
  updates: Partial<Omit<AdminProperty, 'id' | 'createdAt'>>
) {
  try {
    const [updated] = await db
      .update(properties)
      .set(updates)
      .where(eq(properties.id, id))
      .returning();

    if (updated) {
      await db.insert(activityHistory).values({
        actor: 'Brokerage Admin',
        action: `Updated property (${updates.status || (updates.isVerified !== undefined ? (updates.isVerified ? 'Verified' : 'Unverified') : 'Details')})`,
        entityType: 'Property',
        entityLabel: updated.title,
      });
    }
    return updated;
  } catch (error) {
    console.error('Database query failed in updatePropertyRecord:', error);
    throw new Error('Failed to update property listing.', { cause: error });
  }
}

export async function deletePropertyRecord(id: number) {
  try {
    const [deleted] = await db.delete(properties).where(eq(properties.id, id)).returning();
    if (deleted) {
      await db.insert(activityHistory).values({
        actor: 'Brokerage Admin',
        action: 'Removed property listing',
        entityType: 'Property',
        entityLabel: deleted.title,
      });
    }
    return deleted;
  } catch (error) {
    console.error('Database query failed in deletePropertyRecord:', error);
    throw new Error('Failed to remove property listing.', { cause: error });
  }
}

export async function updateLeadRecord(
  id: number,
  updates: Partial<Omit<LeadRecord, 'id' | 'createdAt'>>
) {
  try {
    const [updated] = await db
      .update(leads)
      .set(updates)
      .where(eq(leads.id, id))
      .returning();

    if (updated) {
      await db.insert(activityHistory).values({
        actor: 'Brokerage Admin',
        action: updates.status ? `Changed lead status to ${updates.status}` : 'Updated lead record',
        entityType: 'Lead',
        entityLabel: updated.fullName,
      });
    }
    return updated;
  } catch (error) {
    console.error('Database query failed in updateLeadRecord:', error);
    throw new Error('Failed to update lead.', { cause: error });
  }
}

export async function triggerLeadVoiceCall(id: number) {
  try {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
    if (!lead) return null;

    const [agent] = await db.select().from(voiceAgentConfig).limit(1);
    const agentLabel = agent?.agentName || 'Aria Voice AI';
    const dispatchResult = await dispatchOutboundVapiCall(
      {
        id: lead.id,
        fullName: lead.fullName,
        phone: lead.phone,
        intent: lead.intent as LeadRecord['intent'],
        preferredArea: lead.preferredArea,
        preferredPropertyType: lead.preferredPropertyType,
      },
      agent
        ? {
            agentName: agent.agentName,
            voiceId: agent.voiceId,
            firstMessage: agent.firstMessage,
            systemPrompt: agent.systemPrompt,
          }
        : undefined
    );

    const [updated] = await db
      .update(leads)
      .set({
        callStatus: dispatchResult.callStatus,
      })
      .where(eq(leads.id, id))
      .returning();

    await db.insert(notifications).values({
      category: 'AI Call',
      title: dispatchResult.dispatched
        ? `Outbound Voice Call Initiated — ${lead.fullName}`
        : `Outbound Voice Call Queued — ${lead.fullName}`,
      message: dispatchResult.message,
      isRead: false,
    });

    await db.insert(activityHistory).values({
      actor: agentLabel,
      action: dispatchResult.dispatched
        ? 'Initiated outbound Vapi voice call'
        : 'Queued outbound voice call (awaiting VAPI_API_KEY)',
      entityType: 'Lead',
      entityLabel: lead.fullName,
    });

    return {
      lead: updated,
      dispatched: dispatchResult.dispatched,
      message: dispatchResult.message,
    };
  } catch (error) {
    console.error('Database query failed in triggerLeadVoiceCall:', error);
    throw new Error('Failed to queue outbound AI voice call.', { cause: error });
  }
}

export async function updateMatchStatus(id: number, status: string) {
  try {
    const [updated] = await db
      .update(aiMatches)
      .set({ status })
      .where(eq(aiMatches.id, id))
      .returning();
    return updated;
  } catch (error) {
    console.error('Database query failed in updateMatchStatus:', error);
    throw new Error('Failed to update match status.', { cause: error });
  }
}

export async function createMeetingRecord(data: Omit<typeof meetings.$inferInsert, 'id' | 'createdAt'>) {
  try {
    const [created] = await db.insert(meetings).values(data).returning();
    await db.insert(notifications).values({
      category: 'Meeting',
      title: `Meeting Scheduled: ${created.participantName}`,
      message: `${created.meetingType} set for ${created.scheduledDate} at ${created.scheduledTime}.`,
      isRead: false,
    });
    await db.insert(activityHistory).values({
      actor: 'Brokerage Admin',
      action: 'Scheduled consultation / viewing',
      entityType: 'Meeting',
      entityLabel: created.title,
    });
    return created;
  } catch (error) {
    console.error('Database query failed in createMeetingRecord:', error);
    throw new Error('Failed to schedule meeting.', { cause: error });
  }
}

export async function updateMeetingRecord(
  id: number,
  updates: Partial<Omit<typeof meetings.$inferInsert, 'id' | 'createdAt'>>
) {
  try {
    const [updated] = await db
      .update(meetings)
      .set(updates)
      .where(eq(meetings.id, id))
      .returning();

    if (updated) {
      await db.insert(activityHistory).values({
        actor: 'Brokerage Admin',
        action: `Updated meeting (${updated.status})`,
        entityType: 'Meeting',
        entityLabel: updated.participantName,
      });
    }
    return updated;
  } catch (error) {
    console.error('Database query failed in updateMeetingRecord:', error);
    throw new Error('Failed to update meeting.', { cause: error });
  }
}

export async function updateVoiceAgentConfig(updates: Partial<Omit<VoiceAgentConfig, 'id'>>) {
  try {
    const existing = await db.select().from(voiceAgentConfig).limit(1);
    if (existing.length === 0) {
      const [inserted] = await db
        .insert(voiceAgentConfig)
        .values({ ...SEED_VOICE_AGENT_CONFIG, ...updates })
        .returning();
      return inserted;
    }

    const [updated] = await db
      .update(voiceAgentConfig)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(voiceAgentConfig.id, existing[0].id))
      .returning();

    await db.insert(activityHistory).values({
      actor: 'Brokerage Admin',
      action: 'Updated outbound AI Voice Agent configuration in PostgreSQL',
      entityType: 'VoiceAgent',
      entityLabel: updated.agentName,
    });
    return updated;
  } catch (error) {
    console.error('Database query failed in updateVoiceAgentConfig:', error);
    throw new Error('Failed to save Voice Agent configuration.', { cause: error });
  }
}

export async function updateReviewRecord(id: number, isPublished: boolean) {
  try {
    const [updated] = await db
      .update(reviews)
      .set({ isPublished })
      .where(eq(reviews.id, id))
      .returning();
    return updated;
  } catch (error) {
    console.error('Database query failed in updateReviewRecord:', error);
    throw new Error('Failed to update review visibility.', { cause: error });
  }
}

export async function markAllNotificationsRead() {
  try {
    await db.update(notifications).set({ isRead: true });
    return await db.select().from(notifications).orderBy(desc(notifications.id));
  } catch (error) {
    console.error('Database query failed in markAllNotificationsRead:', error);
    throw new Error('Failed to update notifications.', { cause: error });
  }
}

export async function markNotificationRead(id: number, isRead: boolean) {
  try {
    const [updated] = await db
      .update(notifications)
      .set({ isRead })
      .where(eq(notifications.id, id))
      .returning();
    return updated;
  } catch (error) {
    console.error('Database query failed in markNotificationRead:', error);
    throw new Error('Failed to update notification.', { cause: error });
  }
}

export async function updateSiteSettings(updates: Partial<Omit<SiteSettings, 'id'>>) {
  try {
    const existing = await db.select().from(siteSettings).limit(1);
    if (existing.length === 0) {
      const [inserted] = await db
        .insert(siteSettings)
        .values({ ...SEED_SITE_SETTINGS, ...updates })
        .returning();
      return inserted;
    }

    const [updated] = await db
      .update(siteSettings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(siteSettings.id, existing[0].id))
      .returning();

    await db.insert(activityHistory).values({
      actor: 'Brokerage Admin',
      action: updates.activeTheme
        ? `Updated dynamic branding theme to ${updates.activeTheme}`
        : 'Updated brokerage settings',
      entityType: 'Settings',
      entityLabel: updated.companyName,
    });
    return updated;
  } catch (error) {
    console.error('Database query failed in updateSiteSettings:', error);
    throw new Error('Failed to update site settings.', { cause: error });
  }
}
