import {
  Users,
  Home,
  Clock,
  ShieldCheck,
  CalendarCheck,
  CheckCircle2,
  KeyRound,
  PhoneCall,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import type {
  AdminProperty,
  AiMatchRecord,
  LeadRecord,
  MeetingRecord,
} from '../../types/brokerage';
import { computeDashboardStats } from '../../utils/brokerageLogic';
import { DashboardCard } from '../common/DashboardCard';
import { BarComparisonChart, TrendLineChart } from '../common/Chart';
import { StatusBadge } from '../common/StatusBadge';

export function AdminOverview({
  leads,
  properties,
  meetings,
  matches,
  onNavigate,
}: {
  leads: LeadRecord[];
  properties: AdminProperty[];
  meetings: MeetingRecord[];
  matches: AiMatchRecord[];
  onNavigate: (tab: string) => void;
}) {
  const stats = computeDashboardStats(leads, properties, meetings);
  const buyerConvos = leads.filter((l) => l.leadType === 'Buyer' && l.callDurationSec > 0).length;
  const sellerConvos = leads.filter((l) => l.leadType === 'Seller' && l.callDurationSec > 0).length;
  const rescheduleRequests = meetings.filter((m) => m.status === 'Rescheduled').length;
  const meetingRequests = meetings.filter((m) => m.status === 'Pending Confirmation').length;

  const volumeTrend = [
    { label: 'Jul', value: 18, secondaryValue: 9 },
    { label: 'Aug', value: 24, secondaryValue: 13 },
    { label: 'Sep', value: 29, secondaryValue: 16 },
    { label: 'Oct', value: 36, secondaryValue: 19 },
    { label: 'Nov', value: 42, secondaryValue: 22 },
    { label: 'Dec', value: 48 + leads.length, secondaryValue: 26 },
  ];

  const queryStatusBreakdown = [
    { label: 'Pending Review', value: leads.filter((l) => l.status === 'Pending').length },
    { label: 'Accepted Qualified', value: leads.filter((l) => l.status === 'Accepted').length, accent: true },
    { label: 'Final Stage', value: leads.filter((l) => l.status === 'Final').length, accent: true },
    { label: 'Rejected / Archived', value: leads.filter((l) => l.status === 'Rejected').length },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          label="New Buyer Queries"
          value={stats.newBuyerQueries}
          subtext="Pending qualification"
          icon={<Users className="w-4 h-4" />}
          onClick={() => onNavigate('buyer-queries')}
        />
        <DashboardCard
          label="New Seller Queries"
          value={stats.newSellerQueries}
          subtext="Confidential listing briefs"
          icon={<Home className="w-4 h-4" />}
          onClick={() => onNavigate('seller-queries')}
        />
        <DashboardCard
          label="Pending Queries"
          value={stats.pendingQueries}
          subtext="Awaiting advisor review"
          icon={<Clock className="w-4 h-4" />}
          onClick={() => onNavigate('buyer-queries')}
        />
        <DashboardCard
          label="Verified Properties"
          value={stats.verifiedProperties}
          subtext={`${properties.length} total portfolio assets`}
          icon={<ShieldCheck className="w-4 h-4" />}
          onClick={() => onNavigate('properties')}
        />
        <DashboardCard
          label="Active Meetings"
          value={stats.activeMeetings}
          subtext="Viewings & consultations"
          icon={<CalendarCheck className="w-4 h-4" />}
          onClick={() => onNavigate('meetings')}
        />
        <DashboardCard
          label="Sold Properties"
          value={stats.soldProperties}
          subtext="Closed sales"
          icon={<CheckCircle2 className="w-4 h-4" />}
          onClick={() => onNavigate('properties')}
        />
        <DashboardCard
          label="Rented Properties"
          value={stats.rentedProperties}
          subtext="Active corporate leases"
          icon={<KeyRound className="w-4 h-4" />}
          onClick={() => onNavigate('properties')}
        />
        <DashboardCard
          label="AI Matches Active"
          value={matches.length}
          subtext="AI-generated property fits"
          icon={<Sparkles className="w-4 h-4" />}
          onClick={() => onNavigate('matching')}
        />
      </div>

      {/* AI Voice Agent Activity Summary */}
      <div
        className="rounded-xl border p-5 space-y-4 theme-transition"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Outbound Voice AI Agent Activity</h2>
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              Real-time PostgreSQL call pipeline replacing legacy Airtable sync.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('voice-agent')}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
            style={{
              backgroundColor: 'var(--theme-surface)',
              borderColor: 'var(--theme-border)',
            }}
          >
            Configure Voice Agent
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { label: 'Calls Completed', value: stats.callsCompleted, icon: PhoneCall },
            { label: 'Calls Pending', value: stats.callsPending, icon: Clock },
            { label: 'Buyer Conversations', value: buyerConvos, icon: Users },
            { label: 'Seller Conversations', value: sellerConvos, icon: Home },
            { label: 'Extracted Briefs', value: leads.length, icon: Sparkles },
            { label: 'Meeting Requests', value: meetingRequests, icon: CalendarCheck },
            { label: 'Reschedules', value: rescheduleRequests, icon: RefreshCw },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xl border p-3"
                style={{
                  backgroundColor: 'var(--theme-surface)',
                  borderColor: 'var(--theme-border)',
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Icon className="w-3.5 h-3.5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                  <span className="font-mono-num text-lg font-bold">{item.value}</span>
                </div>
                <div className="text-[11px] font-medium" style={{ color: 'var(--theme-text-muted)' }}>
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2">
          {leads.slice(0, 2).map((lead) => (
            <div
              key={lead.id}
              className="rounded-xl border p-3.5 space-y-1.5"
              style={{ borderColor: 'var(--theme-border)', backgroundColor: 'var(--theme-bg)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">
                  {lead.fullName} · {lead.leadType} ({lead.sourceChannel})
                </span>
                <StatusBadge status={lead.callStatus} />
              </div>
              <p className="text-xs line-clamp-2" style={{ color: 'var(--theme-text-muted)' }}>
                {lead.extractedRequirements}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendLineChart
          title="Buyer & Seller Lead Volume"
          subtitle="6-month qualified inquiry trajectory"
          data={volumeTrend}
          primaryLabel="Buyer Leads"
          secondaryLabel="Seller Mandates"
        />
        <BarComparisonChart
          title="Query Pipeline Status"
          subtitle="Distribution across review stages"
          data={queryStatusBreakdown}
        />
      </div>
    </div>
  );
}
