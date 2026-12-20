import React, { useState } from 'react';
import { Calendar, Clock, Plus, RefreshCw, Check } from 'lucide-react';
import type { MeetingRecord } from '../../types/brokerage';
import { StatusBadge } from './StatusBadge';

export function MeetingCalendar({
  meetings,
  onStatusChange,
  onReschedule,
  onCreateMeeting,
}: {
  meetings: MeetingRecord[];
  onStatusChange: (id: number, status: MeetingRecord['status']) => Promise<void> | void;
  onReschedule: (id: number, date: string, time: string) => Promise<void> | void;
  onCreateMeeting: (data: {
    title: string;
    meetingType: MeetingRecord['meetingType'];
    participantName: string;
    scheduledDate: string;
    scheduledTime: string;
    notes: string;
  }) => Promise<void> | void;
}) {
  const [rescheduleId, setRescheduleId] = useState<number | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState<MeetingRecord['meetingType']>('Buyer Viewing');
  const [formParticipant, setFormParticipant] = useState('');
  const [formDate, setFormDate] = useState('2026-12-12');
  const [formTime, setFormTime] = useState('11:00 AM');
  const [formNotes, setFormNotes] = useState('');

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formParticipant.trim()) return;
    await onCreateMeeting({
      title: formTitle.trim(),
      meetingType: formType,
      participantName: formParticipant.trim(),
      scheduledDate: formDate,
      scheduledTime: formTime,
      notes: formNotes.trim(),
    });
    setFormTitle('');
    setFormParticipant('');
    setFormNotes('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold">Meeting & Viewing Schedule</h3>
          <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            Coordinate verified buyer viewings, seller consultations, and deal finalizations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: 'var(--theme-primary)',
            color: 'var(--theme-primary-contrast)',
          }}
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Schedule Meeting</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-xl border p-4 grid grid-cols-1 md:grid-cols-3 gap-3"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <input
            type="text"
            required
            placeholder="Meeting title (e.g. Villa Walkthrough)"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border outline-none"
            style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
          />
          <select
            value={formType}
            onChange={(e) => setFormType(e.target.value as MeetingRecord['meetingType'])}
            className="px-3 py-2 text-xs rounded-lg border outline-none"
            style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
          >
            <option value="Buyer Viewing">Buyer Viewing</option>
            <option value="Seller Consultation">Seller Consultation</option>
            <option value="Deal Finalization">Deal Finalization</option>
          </select>
          <input
            type="text"
            required
            placeholder="Client / Participant Name"
            value={formParticipant}
            onChange={(e) => setFormParticipant(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border outline-none"
            style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
          />
          <input
            type="date"
            required
            value={formDate}
            onChange={(e) => setFormDate(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border outline-none"
            style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
          />
          <input
            type="text"
            required
            placeholder="Time (e.g. 02:30 PM)"
            value={formTime}
            onChange={(e) => setFormTime(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border outline-none"
            style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Coordination notes"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-lg border outline-none"
              style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
            />
            <button
              type="submit"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--theme-primary)',
                color: 'var(--theme-primary-contrast)',
              }}
            >
              Save
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {meetings.map((meeting) => (
          <div
            key={meeting.id}
            className="rounded-xl border p-4 space-y-3 theme-transition"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium mb-0.5" style={{ color: 'var(--theme-primary)' }}>
                  {meeting.meetingType}
                </div>
                <h4 className="text-sm font-bold">{meeting.title}</h4>
                <div className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                  Participant: <strong className="font-medium">{meeting.participantName}</strong>
                </div>
              </div>
              <StatusBadge status={meeting.status} />
            </div>

            <div
              className="flex flex-wrap items-center gap-4 text-xs py-2 border-y font-mono-num"
              style={{
                borderColor: 'var(--theme-border)',
                color: 'var(--theme-text-muted)',
              }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {meeting.scheduledDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {meeting.scheduledTime}
              </span>
            </div>

            {meeting.notes && (
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {meeting.notes}
              </p>
            )}

            {rescheduleId === meeting.id ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded-lg border outline-none"
                  style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
                />
                <input
                  type="text"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  placeholder="03:00 PM"
                  className="w-28 px-2.5 py-1.5 text-xs rounded-lg border outline-none"
                  style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (newDate && newTime) {
                      await onReschedule(meeting.id, newDate, newTime);
                      setRescheduleId(null);
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer"
                  style={{
                    backgroundColor: 'var(--theme-primary)',
                    color: 'var(--theme-primary-contrast)',
                  }}
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => setRescheduleId(null)}
                  className="px-2.5 py-1.5 text-xs rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--theme-border)' }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {meeting.status !== 'Confirmed' && (
                  <button
                    type="button"
                    onClick={() => onStatusChange(meeting.id, 'Confirmed')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer"
                    style={{
                      backgroundColor: 'var(--theme-primary)',
                      color: 'var(--theme-primary-contrast)',
                    }}
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>Confirm</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setRescheduleId(meeting.id);
                    setNewDate(meeting.scheduledDate);
                    setNewTime(meeting.scheduledTime);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--theme-surface)',
                    borderColor: 'var(--theme-border)',
                  }}
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  <span>Reschedule</span>
                </button>
                {meeting.status !== 'Completed' && (
                  <button
                    type="button"
                    onClick={() => onStatusChange(meeting.id, 'Completed')}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--theme-border)' }}
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
