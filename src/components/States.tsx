import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".2" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function PageSpinner() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center text-forest-700" role="status" aria-label="Loading">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export function Notice({
  title,
  children,
  action,
  tone = 'neutral',
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  tone?: 'neutral' | 'error';
}) {
  return (
    <div
      className={`rounded-3xl border p-8 text-center sm:p-12 ${
        tone === 'error' ? 'border-red-200 bg-red-50' : 'border-forest-800/10 bg-cream-100'
      }`}
    >
      <h3 className="text-2xl">{title}</h3>
      {children && <p className="mx-auto mt-3 max-w-md text-forest-900/70">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Notice
      tone="error"
      title="Something went wrong"
      action={onRetry && <button className="btn-outline" onClick={onRetry}>Try again</button>}
    >
      {message}
    </Notice>
  );
}

export function ForbiddenNotice({ what = 'this area' }: { what?: string }) {
  return (
    <Notice
      title="Needs admin role"
      action={<Link to="/" className="btn-outline">Back home</Link>}
    >
      Your account does not have permission to view {what}. Sign in with an admin account to continue.
    </Notice>
  );
}
