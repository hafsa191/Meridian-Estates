import type {
  AdminProperty,
  AiMatchRecord,
  LeadRecord,
  NotificationRecord,
} from '../../types/brokerage';
import { BarComparisonChart, TrendLineChart } from '../common/Chart';

export function AdminAnalyticsView({
  properties,
  leads,
  matches,
  notifications,
}: {
  properties: AdminProperty[];
  leads: LeadRecord[];
  matches: AiMatchRecord[];
  notifications: NotificationRecord[];
}) {
  const priceTrend = [
    { label: 'Jul', value: 2650000, secondaryValue: 2480000 },
    { label: 'Aug', value: 2820000, secondaryValue: 2610000 },
    { label: 'Sep', value: 3050000, secondaryValue: 2790000 },
    { label: 'Oct', value: 3290000, secondaryValue: 3010000 },
    { label: 'Nov', value: 3480000, secondaryValue: 3180000 },
    { label: 'Dec', value: 3720000, secondaryValue: 3390000 },
  ];

  const buyerSellerVolume = [
    { label: 'Jul', value: 14, secondaryValue: 7 },
    { label: 'Aug', value: 19, secondaryValue: 9 },
    { label: 'Sep', value: 23, secondaryValue: 12 },
    { label: 'Oct', value: 28, secondaryValue: 14 },
    { label: 'Nov', value: 34, secondaryValue: 16 },
    { label: 'Dec', value: 38 + leads.filter((l) => l.leadType === 'Buyer').length, secondaryValue: 18 + leads.filter((l) => l.leadType === 'Seller').length },
  ];

  const matchDistribution = [
    {
      label: '90% – 100% High Confidence',
      value: matches.filter((m) => m.matchScore >= 90).length,
      accent: true,
    },
    {
      label: '75% – 89% Strong Fit',
      value: matches.filter((m) => m.matchScore >= 75 && m.matchScore < 90).length,
      accent: true,
    },
    {
      label: '50% – 74% Moderate Fit',
      value: matches.filter((m) => m.matchScore < 75).length,
    },
  ];

  const queryStatusData = [
    { label: 'Pending', value: leads.filter((l) => l.status === 'Pending').length },
    { label: 'Accepted', value: leads.filter((l) => l.status === 'Accepted').length, accent: true },
    { label: 'Final', value: leads.filter((l) => l.status === 'Final').length, accent: true },
    { label: 'Rejected', value: leads.filter((l) => l.status === 'Rejected').length },
  ];

  const inventoryOutcome = [
    { label: 'Available Verified', value: properties.filter((p) => p.status === 'Available').length, accent: true },
    { label: 'Sold Properties', value: properties.filter((p) => p.status === 'Sold').length },
    { label: 'Rented Properties', value: properties.filter((p) => p.status === 'Rented').length },
    { label: 'Under Offer', value: properties.filter((p) => p.status === 'Under Offer').length },
  ];

  const notificationStats = [
    { label: 'AI Voice Calls', value: notifications.filter((n) => n.category === 'AI Call').length, accent: true },
    { label: 'Match Alerts', value: notifications.filter((n) => n.category === 'Match').length, accent: true },
    { label: 'Meetings', value: notifications.filter((n) => n.category === 'Meeting').length },
    { label: 'New Leads', value: notifications.filter((n) => n.category === 'Lead').length },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold">Brokerage Intelligence & Analytics</h2>
        <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
          Interactive performance trends across property valuations, lead volume, AI match scores, and inventory velocity.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendLineChart
          title="Property Price Trends"
          subtitle="Average asking valuation ($) vs. verified closing price"
          data={priceTrend}
          primaryLabel="Avg Asking Price"
          secondaryLabel="Avg Closing Value"
          valuePrefix="$"
        />
        <TrendLineChart
          title="Buyer vs. Seller Volume"
          subtitle="Monthly qualified inquiry intake"
          data={buyerSellerVolume}
          primaryLabel="Buyer Volume"
          secondaryLabel="Seller Volume"
        />
        <BarComparisonChart
          title="AI Matching Performance"
          subtitle="Distribution of AI-generated match scores"
          data={matchDistribution}
        />
        <BarComparisonChart
          title="Query Status Breakdown"
          subtitle="Current pipeline distribution"
          data={queryStatusData}
        />
        <BarComparisonChart
          title="Sold, Rented & Active Inventory"
          subtitle="Portfolio closing outcomes"
          data={inventoryOutcome}
        />
        <BarComparisonChart
          title="Notification Activity"
          subtitle="Event dispatch by category"
          data={notificationStats}
        />
      </div>
    </div>
  );
}
