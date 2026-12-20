import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-2.5 p-3.5 rounded-xl border shadow-lg text-sm theme-transition"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: t.type === 'error' ? '#dc2626' : 'var(--theme-primary)',
            color: 'var(--theme-text)',
          }}
        >
          {t.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          ) : (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--theme-primary)' }}
            />
          )}
          <span className="flex-1 text-xs leading-relaxed font-medium">{t.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="p-1 rounded hover:opacity-70 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
