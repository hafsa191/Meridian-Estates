import { Bell, CheckCheck } from 'lucide-react';
import type { NotificationRecord } from '../../types/brokerage';

export function NotificationList({
  notifications,
  onMarkRead,
  onMarkAllRead,
}: {
  notifications: NotificationRecord[];
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
}) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold">Notifications Center</h3>
          <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {unreadCount} unread updates from outbound voice calls, AI matches, and client schedules.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
            style={{
              backgroundColor: 'var(--theme-surface)',
              borderColor: 'var(--theme-border)',
            }}
          >
            <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mark All Read</span>
          </button>
        )}
      </div>

      <div
        className="rounded-xl border divide-y"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)',
        }}
      >
        {notifications.map((item) => (
          <div
            key={item.id}
            className="p-4 flex items-start justify-between gap-4"
            style={{
              backgroundColor: item.isRead ? 'transparent' : 'var(--theme-accent-soft)',
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="p-2 rounded-lg border mt-0.5 shrink-0"
                style={{
                  backgroundColor: 'var(--theme-card)',
                  borderColor: 'var(--theme-border)',
                  color: 'var(--theme-primary)',
                }}
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <div className="text-[11px] font-semibold" style={{ color: 'var(--theme-primary)' }}>
                  {item.category} {!item.isRead ? '· Unread' : ''}
                </div>
                <div className="text-sm font-semibold mt-0.5">{item.title}</div>
                <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                  {item.message}
                </p>
              </div>
            </div>
            {!item.isRead && (
              <button
                type="button"
                onClick={() => onMarkRead(item.id)}
                className="px-2.5 py-1 text-xs font-medium rounded-lg border shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--theme-card)',
                  borderColor: 'var(--theme-border)',
                }}
              >
                Mark Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
