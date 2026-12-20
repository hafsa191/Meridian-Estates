import React from 'react';

export function DashboardCard({
  label,
  value,
  subtext,
  icon,
  onClick,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}) {
  const content = (
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="text-xs font-medium mb-1" style={{ color: 'var(--theme-text-muted)' }}>
          {label}
        </div>
        <div className="text-2xl font-bold font-mono-num tracking-tight">{value}</div>
        {subtext && (
          <div className="text-[11px] mt-1" style={{ color: 'var(--theme-text-muted)' }}>
            {subtext}
          </div>
        )}
      </div>
      {icon && (
        <div
          className="p-2.5 rounded-xl border shrink-0"
          style={{
            backgroundColor: 'var(--theme-accent-soft)',
            borderColor: 'var(--theme-border)',
            color: 'var(--theme-primary)',
          }}
        >
          {icon}
        </div>
      )}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full text-left rounded-xl border p-4 theme-transition hover:shadow-sm cursor-pointer"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)',
        }}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className="rounded-xl border p-4 theme-transition"
      style={{
        backgroundColor: 'var(--theme-card)',
        borderColor: 'var(--theme-border)',
      }}
    >
      {content}
    </div>
  );
}
