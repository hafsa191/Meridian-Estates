import { useMemo, useState } from 'react';
import { PhoneCall, Eye, Edit3, Check, X, Clock } from 'lucide-react';
import type { LeadRecord, LeadStatus } from '../../types/brokerage';
import { formatCurrency } from '../../utils/brokerageLogic';
import { StatusBadge } from '../common/StatusBadge';
import { DataTable, type TableColumn } from '../common/DataTable';
import { Modal } from '../common/Modal';

const TABS: Array<'Pending' | 'Accepted' | 'Rejected' | 'Final'> = [
  'Pending',
  'Accepted',
  'Rejected',
  'Final',
];

export function AdminQueriesView({
  leadType,
  leads,
  onUpdateLead,
  onTriggerVoiceCall,
}: {
  leadType: 'Buyer' | 'Seller';
  leads: LeadRecord[];
  onUpdateLead: (id: number, updates: Partial<LeadRecord>) => Promise<void>;
  onTriggerVoiceCall: (id: number) => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<LeadStatus>('Pending');
  const [search, setSearch] = useState('');
  const [viewingLead, setViewingLead] = useState<LeadRecord | null>(null);
  const [editingLead, setEditingLead] = useState<LeadRecord | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editReqs, setEditReqs] = useState('');
  const [editArea, setEditArea] = useState('');
  const [callingId, setCallingId] = useState<number | null>(null);

  const scopedLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (l.leadType !== leadType) return false;
      if (l.status !== activeTab) return false;
      if (!q) return true;
      return (
        l.fullName.toLowerCase().includes(q) ||
        l.preferredArea.toLowerCase().includes(q) ||
        l.extractedRequirements.toLowerCase().includes(q)
      );
    });
  }, [leads, leadType, activeTab, search]);

  const counts = useMemo(() => {
    const byType = leads.filter((l) => l.leadType === leadType);
    return {
      Pending: byType.filter((l) => l.status === 'Pending').length,
      Accepted: byType.filter((l) => l.status === 'Accepted').length,
      Rejected: byType.filter((l) => l.status === 'Rejected').length,
      Final: byType.filter((l) => l.status === 'Final').length,
    };
  }, [leads, leadType]);

  const openEditModal = (lead: LeadRecord) => {
    setEditingLead(lead);
    setEditArea(lead.preferredArea);
    setEditReqs(lead.extractedRequirements);
    setEditNotes(lead.notes);
  };

  const columns: TableColumn<LeadRecord>[] = [
    {
      key: 'client',
      header: 'Client',
      render: (row) => (
        <div>
          <div className="font-bold">{row.fullName}</div>
          <div className="text-[11px] font-mono-num" style={{ color: 'var(--theme-text-muted)' }}>
            {row.phone} · {row.email}
          </div>
        </div>
      ),
    },
    {
      key: 'requirement',
      header: 'Requirement',
      render: (row) => (
        <div className="max-w-xs">
          <div className="font-semibold">
            {row.intent} · {row.preferredPropertyType} · {row.preferredArea}
          </div>
          <div className="text-[11px] line-clamp-1" style={{ color: 'var(--theme-text-muted)' }}>
            {row.extractedRequirements}
          </div>
        </div>
      ),
    },
    {
      key: 'budget',
      header: 'Budget / Valuation',
      align: 'right',
      render: (row) => (
        <span className="font-mono-num font-semibold whitespace-nowrap">
          {row.budgetMax > 0 ? formatCurrency(row.budgetMax, row.intent === 'Rent' ? 'Rent' : 'Buy') : 'TBD'}
        </span>
      ),
    },
    {
      key: 'voice',
      header: 'Channel & AI Call',
      render: (row) => (
        <div className="space-y-1">
          <div className="text-[11px] font-medium">{row.sourceChannel}</div>
          <StatusBadge status={row.callStatus} />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5 flex-wrap">
          <button
            type="button"
            title={`View ${row.fullName}`}
            aria-label={`View ${row.fullName}`}
            onClick={() => setViewingLead(row)}
            className="p-1.5 rounded-lg border cursor-pointer"
            style={{ borderColor: 'var(--theme-border)' }}
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title={`Edit ${row.fullName}`}
            aria-label={`Edit ${row.fullName}`}
            onClick={() => openEditModal(row)}
            className="p-1.5 rounded-lg border cursor-pointer"
            style={{ borderColor: 'var(--theme-border)' }}
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title={`Run AI Call for ${row.fullName}`}
            aria-label={`Run AI Call for ${row.fullName}`}
            disabled={callingId === row.id}
            onClick={async () => {
              setCallingId(row.id);
              await onTriggerVoiceCall(row.id);
              setCallingId(null);
            }}
            className="p-1.5 rounded-lg border cursor-pointer disabled:opacity-50"
            style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-primary)' }}
          >
            <PhoneCall className="w-3.5 h-3.5" />
          </button>
          {row.status !== 'Accepted' && (
            <button
              type="button"
              onClick={() => onUpdateLead(row.id, { status: 'Accepted' })}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-lg cursor-pointer"
              style={{
                backgroundColor: 'var(--theme-primary)',
                color: 'var(--theme-primary-contrast)',
              }}
            >
              <Check className="w-3 h-3" />
              <span>Accept</span>
            </button>
          )}
          {row.status !== 'Final' && row.status === 'Accepted' && (
            <button
              type="button"
              onClick={() => onUpdateLead(row.id, { status: 'Final' })}
              className="px-2 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)' }}
            >
              Move to Final
            </button>
          )}
          {row.status !== 'Pending' && (
            <button
              type="button"
              onClick={() => onUpdateLead(row.id, { status: 'Pending' })}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <Clock className="w-3 h-3" />
              <span>Keep Pending</span>
            </button>
          )}
          {row.status !== 'Rejected' && (
            <button
              type="button"
              onClick={() => onUpdateLead(row.id, { status: 'Rejected' })}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-lg border text-red-700 border-red-200 bg-red-50 cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Reject</span>
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex items-center gap-1 p-1 rounded-xl border"
          role="tablist"
          aria-label={`${leadType} query stages`}
          style={{
            backgroundColor: 'var(--theme-surface)',
            borderColor: 'var(--theme-border)',
          }}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--theme-primary)' : 'transparent',
                  color: active ? 'var(--theme-primary-contrast)' : 'var(--theme-text-muted)',
                }}
              >
                {tab} ({counts[tab]})
              </button>
            );
          })}
        </div>

        <input
          type="search"
          placeholder={`Search ${leadType.toLowerCase()} leads...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-64 px-3.5 py-2 text-xs rounded-lg border outline-none"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)',
          }}
        />
      </div>

      <DataTable
        columns={columns}
        rows={scopedLeads}
        keyExtractor={(row) => row.id}
        emptyTitle={`No ${activeTab.toLowerCase()} ${leadType.toLowerCase()} queries`}
        emptyDescription="New inquiries from AI voice calls, WhatsApp, or online forms appear here automatically."
      />

      <Modal
        open={Boolean(viewingLead)}
        onClose={() => setViewingLead(null)}
        title={viewingLead ? `${viewingLead.fullName} — Lead Dossier` : ''}
        subtitle={viewingLead ? `${viewingLead.leadType} · ${viewingLead.sourceChannel}` : ''}
      >
        {viewingLead && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl border p-4" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
              <div><span style={{ color: 'var(--theme-text-muted)' }}>Phone:</span> <strong className="font-mono-num">{viewingLead.phone}</strong></div>
              <div><span style={{ color: 'var(--theme-text-muted)' }}>Email:</span> <strong>{viewingLead.email}</strong></div>
              <div><span style={{ color: 'var(--theme-text-muted)' }}>Area:</span> <strong>{viewingLead.preferredArea}</strong></div>
              <div><span style={{ color: 'var(--theme-text-muted)' }}>Property:</span> <strong>{viewingLead.preferredPropertyType} ({viewingLead.intent})</strong></div>
              <div><span style={{ color: 'var(--theme-text-muted)' }}>Call Status:</span> <StatusBadge status={viewingLead.callStatus} /></div>
              <div><span style={{ color: 'var(--theme-text-muted)' }}>Duration:</span> <strong className="font-mono-num">{viewingLead.callDurationSec}s</strong></div>
            </div>
            <div>
              <div className="font-bold mb-1">Extracted Requirements</div>
              <p className="leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>{viewingLead.extractedRequirements}</p>
            </div>
            <div>
              <div className="font-bold mb-1">Voice AI / Intake Transcript</div>
              <div className="rounded-xl border p-3.5 leading-relaxed" style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}>
                {viewingLead.aiTranscript || 'No transcript logged yet.'}
              </div>
            </div>
            {viewingLead.notes && (
              <div>
                <div className="font-bold mb-1">Advisor Notes</div>
                <p style={{ color: 'var(--theme-text-muted)' }}>{viewingLead.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editingLead)}
        onClose={() => setEditingLead(null)}
        title={editingLead ? `Edit ${editingLead.fullName}` : ''}
      >
        {editingLead && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onUpdateLead(editingLead.id, {
                preferredArea: editArea,
                extractedRequirements: editReqs,
                notes: editNotes,
              });
              setEditingLead(null);
            }}
            className="space-y-3 text-xs"
          >
            <div>
              <label className="block font-medium mb-1">Preferred District / Area</label>
              <input
                type="text"
                value={editArea}
                onChange={(e) => setEditArea(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Extracted Requirements</label>
              <textarea
                rows={3}
                value={editReqs}
                onChange={(e) => setEditReqs(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Internal Advisor Notes</label>
              <textarea
                rows={2}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 font-semibold rounded-lg cursor-pointer"
              style={{
                backgroundColor: 'var(--theme-primary)',
                color: 'var(--theme-primary-contrast)',
              }}
            >
              Save Changes
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
