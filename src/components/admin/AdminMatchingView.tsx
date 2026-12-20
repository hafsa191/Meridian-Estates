import { useMemo, useState } from 'react';
import { Sparkles, RefreshCw, Check, X } from 'lucide-react';
import type { AdminProperty, AiMatchRecord, LeadRecord } from '../../types/brokerage';
import { formatCurrency } from '../../utils/brokerageLogic';
import { StatusBadge } from '../common/StatusBadge';

export function AdminMatchingView({
  leads,
  properties,
  matches,
  onRecomputeAll,
  onUpdateMatchStatus,
}: {
  leads: LeadRecord[];
  properties: AdminProperty[];
  matches: AiMatchRecord[];
  onRecomputeAll: () => Promise<void>;
  onUpdateMatchStatus: (id: number, status: 'Shortlisted' | 'Dismissed') => Promise<void>;
}) {
  const [recomputing, setRecomputing] = useState(false);

  const groupedByLead = useMemo(() => {
    const buyerLeads = leads.filter((l) => l.leadType === 'Buyer');
    return buyerLeads.map((lead) => {
      const leadMatches = matches
        .filter((m) => m.leadId === lead.id)
        .sort((a, b) => b.matchScore - a.matchScore)
        .map((m) => ({
          match: m,
          property: properties.find((p) => p.id === m.propertyId),
        }))
        .filter((item) => item.property !== undefined);
      return { lead, items: leadMatches };
    });
  }, [leads, properties, matches]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold">AI Property Matching Engine</h2>
          <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            Buyer requirements automatically scored against verified PostgreSQL inventory.
          </p>
        </div>
        <button
          type="button"
          disabled={recomputing}
          onClick={async () => {
            setRecomputing(true);
            await onRecomputeAll();
            setRecomputing(false);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-60"
          style={{
            backgroundColor: 'var(--theme-primary)',
            color: 'var(--theme-primary-contrast)',
          }}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${recomputing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{recomputing ? 'Recomputing...' : 'Recompute AI Matches'}</span>
        </button>
      </div>

      <div className="space-y-5">
        {groupedByLead.map(({ lead, items }) => (
          <div
            key={lead.id}
            className="rounded-xl border p-5 space-y-4 theme-transition"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
            }}
          >
            <div
              className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{lead.fullName}</span>
                  <StatusBadge status={lead.status} />
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                  Requirement: {lead.intent} · {lead.preferredPropertyType} in {lead.preferredArea} ·{' '}
                  {lead.minBedrooms}+ Beds · Budget up to{' '}
                  <span className="font-mono-num font-semibold">
                    {formatCurrency(lead.budgetMax || 0, lead.intent === 'Rent' ? 'Rent' : 'Buy')}
                  </span>
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--theme-primary)' }}>
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>AI-Generated Matches ({items.length})</span>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="text-xs py-2" style={{ color: 'var(--theme-text-muted)' }}>
                No matching properties above threshold yet. Click Recompute AI Matches after adding inventory.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {items.map(({ match, property }) => {
                  if (!property) return null;
                  return (
                    <div
                      key={match.id}
                      className="rounded-xl border p-4 flex flex-col justify-between gap-3"
                      style={{
                        backgroundColor: 'var(--theme-surface)',
                        borderColor: 'var(--theme-border)',
                      }}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold" style={{ color: 'var(--theme-primary)' }}>
                            AI-Generated Match
                          </span>
                          <span className="font-mono-num text-sm font-extrabold">
                            {match.matchScore}% Match
                          </span>
                        </div>

                        <div
                          className="h-2 w-full rounded-full overflow-hidden"
                          style={{ backgroundColor: 'var(--theme-border)' }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${match.matchScore}%`,
                              backgroundColor: 'var(--theme-primary)',
                            }}
                          />
                        </div>

                        <div>
                          <div className="text-xs font-bold">{property.title}</div>
                          <div className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                            {property.area} ·{' '}
                            <span className="font-mono-num">
                              {formatCurrency(property.price, property.listingType)}
                            </span>
                          </div>
                        </div>

                        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                          {match.matchReason}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--theme-border)' }}>
                        <StatusBadge status={match.status} />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateMatchStatus(match.id, 'Shortlisted')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer"
                            style={{
                              backgroundColor: 'var(--theme-primary)',
                              color: 'var(--theme-primary-contrast)',
                            }}
                          >
                            <Check className="w-3 h-3" />
                            <span>Shortlist</span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Dismiss match ${property.title}`}
                            onClick={() => onUpdateMatchStatus(match.id, 'Dismissed')}
                            className="p-1.5 rounded-lg border cursor-pointer"
                            style={{ borderColor: 'var(--theme-border)' }}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
