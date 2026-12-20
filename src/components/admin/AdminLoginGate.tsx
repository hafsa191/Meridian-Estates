import { ArrowLeft, ShieldCheck, LogIn, Layers } from 'lucide-react';

export function AdminLoginGate({
  companyName,
  authError,
  onSignInGoogle,
  onEnterSandbox,
  onBackToSite,
}: {
  companyName: string;
  authError: string | null;
  onSignInGoogle: () => Promise<void>;
  onEnterSandbox: () => void;
  onBackToSite: () => void;
}) {
  return (
    <div
      className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 theme-transition"
      style={{ backgroundColor: 'var(--theme-bg)', color: 'var(--theme-text)' }}
    >
      <div
        className="w-full max-w-md rounded-2xl border p-6 sm:p-8 shadow-sm space-y-6"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)',
        }}
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline cursor-pointer"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Public Site</span>
          </button>
          <ShieldCheck className="w-5 h-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold" style={{ color: 'var(--theme-primary)' }}>
            {companyName}
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Brokerage Operations Portal</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
            Sign in with your authorized Google account to manage PostgreSQL property inventory, outbound Voice AI configuration, and confidential buyer/seller queries.
          </p>
        </div>

        {authError && (
          <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {authError}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={onSignInGoogle}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold rounded-xl cursor-pointer theme-transition"
            style={{
              backgroundColor: 'var(--theme-primary)',
              color: 'var(--theme-primary-contrast)',
            }}
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>Sign in with Google</span>
          </button>

          <button
            type="button"
            onClick={onEnterSandbox}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold rounded-xl border cursor-pointer theme-transition"
            style={{
              backgroundColor: 'var(--theme-surface)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-text)',
            }}
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>Preview Admin Workspace (Sandbox)</span>
          </button>
        </div>

        <p className="text-[11px] leading-relaxed text-center" style={{ color: 'var(--theme-text-muted)' }}>
          Protected PostgreSQL writes verify Google Firebase ID tokens on the server. Sandbox mode lets you inspect and test every dashboard workflow locally.
        </p>
      </div>
    </div>
  );
}
