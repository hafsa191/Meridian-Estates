import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import type {
  ActivityRecord,
  AdminProperty,
  AiMatchRecord,
  LeadRecord,
  MeetingRecord,
  NotificationRecord,
  PublicProperty,
  ReviewRecord,
  SiteSettings,
  ThemeId,
  TrustStats,
  VoiceAgentConfig,
} from './types/brokerage';
import {
  SEED_ACTIVITY,
  SEED_LEADS,
  SEED_MEETINGS,
  SEED_NOTIFICATIONS,
  SEED_PROPERTIES,
  SEED_REVIEWS,
  SEED_SITE_SETTINGS,
  SEED_VOICE_AGENT_CONFIG,
} from './data/seedData';
import {
  computePropertyMatchScore,
  sanitizePropertyForPublic,
} from './utils/brokerageLogic';
import { PublicSite } from './components/public/PublicSite';
import { AdminLoginGate } from './components/admin/AdminLoginGate';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ToastStack, type ToastMessage } from './components/common/Toast';

function buildInitialSandboxMatches(
  props: AdminProperty[],
  leads: LeadRecord[]
): AiMatchRecord[] {
  const result: AiMatchRecord[] = [];
  let nextId = 1;
  for (const lead of leads) {
    if (lead.leadType !== 'Buyer') continue;
    for (const prop of props) {
      if (prop.status !== 'Available') continue;
      const { score, reasons } = computePropertyMatchScore(lead, prop);
      if (score >= 55) {
        result.push({
          id: nextId++,
          leadId: lead.id,
          propertyId: prop.id,
          matchScore: score,
          matchReason: reasons.join(' · ') || 'Criteria alignment',
          status: score >= 85 ? 'Shortlisted' : 'Suggested',
        });
      }
    }
  }
  return result.sort((a, b) => b.matchScore - a.matchScore);
}

function BrokerageAppShell() {
  const {
    user,
    idToken,
    sandboxMode,
    authError,
    signInWithGoogle,
    enterSandboxMode,
    exitAdminSession,
  } = useAuth();
  const { setThemeId } = useTheme();

  const [viewMode, setViewMode] = useState<'public' | 'admin'>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === 'admin' ? 'admin' : 'public';
  });

  const [publicLoading, setPublicLoading] = useState(true);
  const [publicProperties, setPublicProperties] = useState<PublicProperty[]>([]);
  const [publicReviews, setPublicReviews] = useState<ReviewRecord[]>([]);
  const [publicStats, setPublicStats] = useState<TrustStats>({
    propertiesListed: 150,
    propertiesSold: 65,
    propertiesRented: 89,
    clientsServed: 317,
    successfulMatches: 204,
  });
  const [settings, setSettings] = useState<SiteSettings>({
    id: 1,
    ...SEED_SITE_SETTINGS,
  });

  // Admin state (populated from PostgreSQL when authenticated, or deterministic sandbox data in Sandbox Mode)
  const [adminProperties, setAdminProperties] = useState<AdminProperty[]>(() =>
    SEED_PROPERTIES.map((p, idx) => ({ ...p, id: idx + 1 }))
  );
  const [adminLeads, setAdminLeads] = useState<LeadRecord[]>(() =>
    SEED_LEADS.map((l, idx) => ({ ...l, id: idx + 1 }))
  );
  const [adminMatches, setAdminMatches] = useState<AiMatchRecord[]>(() => {
    const props = SEED_PROPERTIES.map((p, idx) => ({ ...p, id: idx + 1 }));
    const lds = SEED_LEADS.map((l, idx) => ({ ...l, id: idx + 1 }));
    return buildInitialSandboxMatches(props, lds);
  });
  const [adminMeetings, setAdminMeetings] = useState<MeetingRecord[]>(() =>
    SEED_MEETINGS.map((m, idx) => ({ ...m, id: idx + 1 }))
  );
  const [voiceConfig, setVoiceConfig] = useState<VoiceAgentConfig>({
    id: 1,
    ...SEED_VOICE_AGENT_CONFIG,
  });
  const [adminReviews, setAdminReviews] = useState<ReviewRecord[]>(() =>
    SEED_REVIEWS.map((r, idx) => ({ ...r, id: idx + 1 }))
  );
  const [notifications, setNotifications] = useState<NotificationRecord[]>(() =>
    SEED_NOTIFICATIONS.map((n, idx) => ({ ...n, id: idx + 1 }))
  );
  const [history, setHistory] = useState<ActivityRecord[]>(() =>
    SEED_ACTIVITY.map((a, idx) => ({ ...a, id: idx + 1 }))
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const loadPublicBootstrap = useCallback(async () => {
    setPublicLoading(true);
    try {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) throw new Error('Failed to load brokerage listings');
      const data = await res.json();
      setPublicProperties(data.properties || []);
      setPublicReviews(data.reviews || []);
      if (data.settings) {
        setSettings(data.settings);
        if (data.settings.activeTheme) {
          setThemeId(data.settings.activeTheme);
        }
      }
      if (data.stats) setPublicStats(data.stats);
    } catch {
      // Fallback gracefully if backend temporarily unavailable
      setPublicProperties(
        SEED_PROPERTIES.filter((p) => p.isVerified && p.status === 'Available').map((p, i) =>
          sanitizePropertyForPublic({ ...p, id: i + 1 })
        )
      );
      setPublicReviews(SEED_REVIEWS.map((r, i) => ({ ...r, id: i + 1 })));
    } finally {
      setPublicLoading(false);
    }
  }, [setThemeId]);

  const loadAdminDashboard = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Unable to load PostgreSQL admin workspace');
      const data = await res.json();
      setAdminProperties(data.properties || []);
      setAdminLeads(data.leads || []);
      setAdminMatches(data.matches || []);
      setAdminMeetings(data.meetings || []);
      if (data.voiceAgentConfig) setVoiceConfig(data.voiceAgentConfig);
      setAdminReviews(data.reviews || []);
      setNotifications(data.notifications || []);
      setHistory(data.history || []);
      if (data.settings) {
        setSettings(data.settings);
        setThemeId(data.settings.activeTheme);
      }
    } catch (err: unknown) {
      pushToast('error', err instanceof Error ? err.message : 'Admin load error');
    }
  }, [pushToast, setThemeId]);

  useEffect(() => {
    loadPublicBootstrap();
  }, [loadPublicBootstrap]);

  useEffect(() => {
    if (viewMode === 'admin' && idToken) {
      loadAdminDashboard(idToken);
    }
  }, [viewMode, idToken, loadAdminDashboard]);

  const adminFetch = async (url: string, options: RequestInit = {}) => {
    if (!idToken) return null;
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || 'Request failed');
    }
    return res.json();
  };

  const handlePublicInquiry = async (payload: {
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
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/public/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast('error', err.error || 'Unable to submit requirement.');
        return false;
      }

      // Reflect immediately in sandbox state as well so testers see it seamlessly
      const newLeadId = Date.now();
      const newLead: LeadRecord = {
        id: newLeadId,
        ...payload,
        status: 'Pending',
        callStatus: payload.sourceChannel === 'AI Voice Call' ? 'Queued' : 'Callback Requested',
        callDurationSec: 0,
        aiTranscript: '',
        notes: 'Submitted via Meridian Estates public portal.',
      };
      setAdminLeads((prev) => [newLead, ...prev]);
      setPublicStats((prev) => ({
        ...prev,
        clientsServed: prev.clientsServed + 1,
      }));
      pushToast('success', 'Inquiry submitted and queued for intelligent matching.');
      return true;
    } catch {
      pushToast('error', 'Network error while submitting your inquiry.');
      return false;
    }
  };

  const handleThemeChange = async (nextTheme: ThemeId) => {
    setThemeId(nextTheme);
    setSettings((prev) => ({ ...prev, activeTheme: nextTheme }));
    if (idToken) {
      try {
        await adminFetch('/api/admin/settings', {
          method: 'PATCH',
          body: JSON.stringify({ activeTheme: nextTheme }),
        });
      } catch {
        // Theme applied locally even if viewer isn't signed into admin
      }
    }
  };

  const handleCreateProperty = async (data: Omit<AdminProperty, 'id' | 'createdAt'>) => {
    if (idToken) {
      const created = await adminFetch('/api/admin/properties', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setAdminProperties((prev) => [created, ...prev]);
      await loadPublicBootstrap();
    } else {
      const created: AdminProperty = { ...data, id: Date.now() };
      setAdminProperties((prev) => [created, ...prev]);
      if (created.isVerified && created.status === 'Available') {
        setPublicProperties((prev) => [sanitizePropertyForPublic(created), ...prev]);
      }
    }
    pushToast('success', `Property "${data.title}" added.`);
  };

  const handleUpdateProperty = async (id: number, updates: Partial<AdminProperty>) => {
    if (idToken) {
      const updated = await adminFetch(`/api/admin/properties/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setAdminProperties((prev) => prev.map((p) => (p.id === id ? updated : p)));
      await loadPublicBootstrap();
    } else {
      setAdminProperties((prev) => {
        const nextList = prev.map((p) => (p.id === id ? { ...p, ...updates } : p));
        setPublicProperties(
          nextList
            .filter((p) => p.isVerified && p.status === 'Available')
            .map(sanitizePropertyForPublic)
        );
        return nextList;
      });
    }
    pushToast('success', 'Property updated.');
  };

  const handleDeleteProperty = async (id: number) => {
    if (idToken) {
      await adminFetch(`/api/admin/properties/${id}`, { method: 'DELETE' });
      await loadPublicBootstrap();
    }
    setAdminProperties((prev) => prev.filter((p) => p.id !== id));
    setPublicProperties((prev) => prev.filter((p) => p.id !== id));
    pushToast('info', 'Property removed.');
  };

  const handleUpdateLead = async (id: number, updates: Partial<LeadRecord>) => {
    if (idToken) {
      const updated = await adminFetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setAdminLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
    } else {
      setAdminLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)));
    }
    pushToast('success', 'Lead status updated.');
  };

  const handleTriggerVoiceCall = async (id: number) => {
    if (idToken) {
      const result = await adminFetch(`/api/admin/leads/${id}/trigger-call`, {
        method: 'POST',
      });
      if (result?.lead) {
        setAdminLeads((prev) => prev.map((l) => (l.id === id ? result.lead : l)));
      }
      await loadAdminDashboard(idToken);
      pushToast(
        result?.dispatched ? 'success' : 'info',
        result?.message || 'Lead queued for outbound Vapi voice call.'
      );
    } else {
      setAdminLeads((prev) =>
        prev.map((l) =>
          l.id === id
            ? {
                ...l,
                callStatus: 'Queued',
              }
            : l
        )
      );
      pushToast(
        'info',
        'Outbound voice call queued locally. Configure VAPI_API_KEY later to dispatch live phone calls.'
      );
    }
  };

  const handleRecomputeMatches = async () => {
    if (idToken) {
      const nextMatches = await adminFetch('/api/admin/matches/recompute', { method: 'POST' });
      setAdminMatches(nextMatches);
    } else {
      setAdminMatches(buildInitialSandboxMatches(adminProperties, adminLeads));
    }
    pushToast('success', 'AI property matches recomputed.');
  };

  const handleUpdateMatchStatus = async (id: number, status: 'Shortlisted' | 'Dismissed') => {
    if (idToken) {
      const updated = await adminFetch(`/api/admin/matches/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setAdminMatches((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } else {
      setAdminMatches((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    }
    pushToast('success', `Match marked as ${status}.`);
  };

  const handleCreateMeeting = async (data: {
    title: string;
    meetingType: MeetingRecord['meetingType'];
    participantName: string;
    scheduledDate: string;
    scheduledTime: string;
    notes: string;
  }) => {
    if (idToken) {
      const created = await adminFetch('/api/admin/meetings', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setAdminMeetings((prev) => [...prev, created]);
    } else {
      setAdminMeetings((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...data,
          leadId: null,
          propertyId: null,
          status: 'Confirmed',
        },
      ]);
    }
    pushToast('success', `Meeting scheduled with ${data.participantName}.`);
  };

  const handleUpdateMeeting = async (id: number, updates: Partial<MeetingRecord>) => {
    if (idToken) {
      const updated = await adminFetch(`/api/admin/meetings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setAdminMeetings((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } else {
      setAdminMeetings((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
    }
    pushToast('success', 'Meeting schedule updated.');
  };

  const handleSaveVoiceConfig = async (updates: Partial<VoiceAgentConfig>) => {
    if (idToken) {
      const updated = await adminFetch('/api/admin/voice-agent', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setVoiceConfig(updated);
    } else {
      setVoiceConfig((prev) => ({ ...prev, ...updates }));
    }
    pushToast('success', 'Voice AI Agent configuration saved.');
  };

  const handleToggleReview = async (id: number, isPublished: boolean) => {
    if (idToken) {
      const updated = await adminFetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished }),
      });
      setAdminReviews((prev) => prev.map((r) => (r.id === id ? updated : r)));
      await loadPublicBootstrap();
    } else {
      const next = adminReviews.map((r) => (r.id === id ? { ...r, isPublished } : r));
      setAdminReviews(next);
      setPublicReviews(next.filter((r) => r.isPublished));
    }
    pushToast('success', isPublished ? 'Review published.' : 'Review hidden.');
  };

  const handleMarkNotificationRead = async (id: number) => {
    if (idToken) {
      await adminFetch(`/api/admin/notifications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isRead: true }),
      });
    }
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleMarkAllNotificationsRead = async () => {
    if (idToken) {
      await adminFetch('/api/admin/notifications/read-all', { method: 'PATCH' });
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleSaveSettings = async (updates: Partial<SiteSettings>) => {
    if (idToken) {
      const updated = await adminFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setSettings(updated);
      if (updated.activeTheme) setThemeId(updated.activeTheme);
    } else {
      setSettings((prev) => ({ ...prev, ...updates }));
      if (updates.activeTheme) setThemeId(updates.activeTheme);
    }
    pushToast('success', 'Branding and brokerage settings updated.');
  };

  return (
    <>
      {viewMode === 'public' ? (
        <PublicSite
          properties={publicProperties}
          reviews={publicReviews}
          settings={settings}
          stats={publicStats}
          loading={publicLoading}
          onOpenAdmin={() => setViewMode('admin')}
          onThemeChange={handleThemeChange}
          onSubmitInquiry={handlePublicInquiry}
        />
      ) : !user && !sandboxMode ? (
        <AdminLoginGate
          companyName={settings.companyName}
          authError={authError}
          onSignInGoogle={signInWithGoogle}
          onEnterSandbox={enterSandboxMode}
          onBackToSite={() => setViewMode('public')}
        />
      ) : (
        <AdminDashboard
          userEmail={user?.email || 'admin@meridianestates.com'}
          sandboxMode={sandboxMode && !user}
          properties={adminProperties}
          leads={adminLeads}
          matches={adminMatches}
          meetings={adminMeetings}
          voiceAgentConfig={voiceConfig}
          reviews={adminReviews}
          notifications={notifications}
          history={history}
          settings={settings}
          onBackToSite={() => setViewMode('public')}
          onSignOut={async () => {
            await exitAdminSession();
            setViewMode('public');
          }}
          onThemeChange={handleThemeChange}
          onCreateProperty={handleCreateProperty}
          onUpdateProperty={handleUpdateProperty}
          onDeleteProperty={handleDeleteProperty}
          onUpdateLead={handleUpdateLead}
          onTriggerVoiceCall={handleTriggerVoiceCall}
          onRecomputeMatches={handleRecomputeMatches}
          onUpdateMatchStatus={handleUpdateMatchStatus}
          onCreateMeeting={handleCreateMeeting}
          onUpdateMeeting={handleUpdateMeeting}
          onSaveVoiceConfig={handleSaveVoiceConfig}
          onToggleReview={handleToggleReview}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          onSaveSettings={handleSaveSettings}
        />
      )}

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider initialTheme="luxury-gold">
        <BrokerageAppShell />
      </ThemeProvider>
    </AuthProvider>
  );
}
