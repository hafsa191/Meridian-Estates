import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Home,
  Building2,
  Sparkles,
  Calendar,
  PhoneCall,
  Bell,
  BarChart3,
  Star,
  History,
  Settings,
  ArrowLeft,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import type {
  ActivityRecord,
  AdminProperty,
  AiMatchRecord,
  LeadRecord,
  MeetingRecord,
  NotificationRecord,
  ReviewRecord,
  SiteSettings,
  ThemeId,
  VoiceAgentConfig,
} from '../../types/brokerage';
import { ThemeSelector } from '../common/ThemeSelector';
import { MeetingCalendar } from '../common/MeetingCalendar';
import { NotificationList } from '../common/NotificationList';
import { AdminOverview } from './AdminOverview';
import { AdminQueriesView } from './AdminQueriesView';
import { AdminPropertiesView } from './AdminPropertiesView';
import { AdminMatchingView } from './AdminMatchingView';
import { AdminVoiceAgentView } from './AdminVoiceAgentView';
import { AdminAnalyticsView } from './AdminAnalyticsView';
import { AdminSettingsView } from './AdminSettingsView';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'buyer-queries', label: 'Buyer Queries', icon: Users },
  { id: 'seller-queries', label: 'Seller Queries', icon: Home },
  { id: 'properties', label: 'Properties', icon: Building2 },
  { id: 'matching', label: 'Matching', icon: Sparkles },
  { id: 'meetings', label: 'Meetings', icon: Calendar },
  { id: 'voice-agent', label: 'AI Voice Agent', icon: PhoneCall },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'history', label: 'History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminDashboard({
  userEmail,
  sandboxMode,
  properties,
  leads,
  matches,
  meetings,
  voiceAgentConfig,
  reviews,
  notifications,
  history,
  settings,
  onBackToSite,
  onSignOut,
  onThemeChange,
  onCreateProperty,
  onUpdateProperty,
  onDeleteProperty,
  onUpdateLead,
  onTriggerVoiceCall,
  onRecomputeMatches,
  onUpdateMatchStatus,
  onCreateMeeting,
  onUpdateMeeting,
  onSaveVoiceConfig,
  onToggleReview,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onSaveSettings,
}: {
  userEmail: string;
  sandboxMode: boolean;
  properties: AdminProperty[];
  leads: LeadRecord[];
  matches: AiMatchRecord[];
  meetings: MeetingRecord[];
  voiceAgentConfig: VoiceAgentConfig;
  reviews: ReviewRecord[];
  notifications: NotificationRecord[];
  history: ActivityRecord[];
  settings: SiteSettings;
  onBackToSite: () => void;
  onSignOut: () => void;
  onThemeChange: (themeId: ThemeId) => void;
  onCreateProperty: (data: Omit<AdminProperty, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateProperty: (id: number, updates: Partial<AdminProperty>) => Promise<void>;
  onDeleteProperty: (id: number) => Promise<void>;
  onUpdateLead: (id: number, updates: Partial<LeadRecord>) => Promise<void>;
  onTriggerVoiceCall: (id: number) => Promise<void>;
  onRecomputeMatches: () => Promise<void>;
  onUpdateMatchStatus: (id: number, status: 'Shortlisted' | 'Dismissed') => Promise<void>;
  onCreateMeeting: (data: {
    title: string;
    meetingType: MeetingRecord['meetingType'];
    participantName: string;
    scheduledDate: string;
    scheduledTime: string;
    notes: string;
  }) => Promise<void>;
  onUpdateMeeting: (id: number, updates: Partial<MeetingRecord>) => Promise<void>;
  onSaveVoiceConfig: (updates: Partial<VoiceAgentConfig>) => Promise<void>;
  onToggleReview: (id: number, isPublished: boolean) => Promise<void>;
  onMarkNotificationRead: (id: number) => Promise<void>;
  onMarkAllNotificationsRead: () => Promise<void>;
  onSaveSettings: (updates: Partial<SiteSettings>) => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadNotifications = notifications.filter((n) => !n.isRead).length;
  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/10">
        <div className="font-display text-base font-extrabold tracking-tight text-white">
          {settings.companyName}
        </div>
        <div className="text-[11px] mt-0.5" style={{ color: 'var(--theme-sidebar-muted)' }}>
          {sandboxMode ? 'Sandbox Workspace' : userEmail}
        </div>
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--theme-primary)' : 'transparent',
                color: active ? '#ffffff' : 'var(--theme-sidebar-muted)',
              }}
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'notifications' && unreadNotifications > 0 && (
                <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded bg-white/15 text-white">
                  {unreadNotifications}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1.5">
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl text-white/80 hover:bg-white/10 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Public Website</span>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl text-white/70 hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{sandboxMode ? 'Exit Sandbox' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen flex theme-transition"
      style={{ backgroundColor: 'var(--theme-bg)', color: 'var(--theme-text)' }}
    >
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block w-64 shrink-0 border-r"
        style={{
          backgroundColor: 'var(--theme-sidebar-bg)',
          borderColor: 'var(--theme-border)',
        }}
      >
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-64 h-full"
            style={{ backgroundColor: 'var(--theme-sidebar-bg)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-2">
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b flex items-center justify-between gap-4 theme-transition"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden p-2 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                Admin Portal / {activeNav.label}
              </div>
              <h1 className="text-base font-bold tracking-tight truncate">{activeNav.label}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeSelector onThemeSelect={onThemeChange} />
            <button
              type="button"
              onClick={onBackToSite}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--theme-surface)',
                borderColor: 'var(--theme-border)',
              }}
            >
              <span>View Public Site</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <AdminOverview
              leads={leads}
              properties={properties}
              meetings={meetings}
              matches={matches}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'buyer-queries' && (
            <AdminQueriesView
              leadType="Buyer"
              leads={leads}
              onUpdateLead={onUpdateLead}
              onTriggerVoiceCall={onTriggerVoiceCall}
            />
          )}

          {activeTab === 'seller-queries' && (
            <AdminQueriesView
              leadType="Seller"
              leads={leads}
              onUpdateLead={onUpdateLead}
              onTriggerVoiceCall={onTriggerVoiceCall}
            />
          )}

          {activeTab === 'properties' && (
            <AdminPropertiesView
              properties={properties}
              onCreateProperty={onCreateProperty}
              onUpdateProperty={onUpdateProperty}
              onDeleteProperty={onDeleteProperty}
            />
          )}

          {activeTab === 'matching' && (
            <AdminMatchingView
              leads={leads}
              properties={properties}
              matches={matches}
              onRecomputeAll={onRecomputeMatches}
              onUpdateMatchStatus={onUpdateMatchStatus}
            />
          )}

          {activeTab === 'meetings' && (
            <MeetingCalendar
              meetings={meetings}
              onStatusChange={(id, status) => onUpdateMeeting(id, { status })}
              onReschedule={(id, scheduledDate, scheduledTime) =>
                onUpdateMeeting(id, { scheduledDate, scheduledTime, status: 'Rescheduled' })
              }
              onCreateMeeting={onCreateMeeting}
            />
          )}

          {activeTab === 'voice-agent' && (
            <AdminVoiceAgentView
              config={voiceAgentConfig}
              leads={leads}
              onSaveConfig={onSaveVoiceConfig}
              onTriggerCall={onTriggerVoiceCall}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationList
              notifications={notifications}
              onMarkRead={onMarkNotificationRead}
              onMarkAllRead={onMarkAllNotificationsRead}
            />
          )}

          {activeTab === 'analytics' && (
            <AdminAnalyticsView
              properties={properties}
              leads={leads}
              matches={matches}
              notifications={notifications}
            />
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold">Client Reviews Moderation</h2>
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  Control which verified buyer and seller testimonials appear on the public brokerage homepage.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border p-4 space-y-3"
                    style={{ backgroundColor: 'var(--theme-card)', borderColor: 'var(--theme-border)' }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold">{rev.clientName}</div>
                        <div className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                          {rev.clientRole} · {rev.location} · {rev.rating}/5 Stars
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleReview(rev.id, !rev.isPublished)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer"
                        style={{
                          backgroundColor: rev.isPublished ? 'var(--theme-primary)' : 'var(--theme-surface)',
                          color: rev.isPublished ? 'var(--theme-primary-contrast)' : 'var(--theme-text)',
                          borderColor: 'var(--theme-border)',
                        }}
                      >
                        {rev.isPublished ? 'Published' : 'Hidden'}
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                      “{rev.comment}”
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold">Brokerage Activity & Audit History</h2>
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  PostgreSQL ledger of advisor actions, AI matching runs, and Voice Agent calls.
                </p>
              </div>
              <div
                className="rounded-xl border divide-y"
                style={{ backgroundColor: 'var(--theme-card)', borderColor: 'var(--theme-border)' }}
              >
                {history.map((item) => (
                  <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <span className="font-bold">{item.actor}</span>{' '}
                      <span style={{ color: 'var(--theme-text-muted)' }}>{item.action}</span>{' '}
                      <span className="font-semibold">({item.entityLabel})</span>
                    </div>
                    <span className="text-[11px] font-mono-num shrink-0" style={{ color: 'var(--theme-text-muted)' }}>
                      {item.entityType}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <AdminSettingsView settings={settings} onSaveSettings={onSaveSettings} />
          )}
        </main>
      </div>
    </div>
  );
}
