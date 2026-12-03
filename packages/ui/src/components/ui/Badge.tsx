import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'coral';

const toneMap: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--surface-subtle)] text-[var(--ink)] border-[var(--line)]',
  brand: 'bg-[var(--accent-soft)] text-[var(--accent)] border-transparent',
  success: 'bg-emerald-50 text-[var(--success)] border-emerald-200',
  warning: 'bg-amber-50 text-[var(--warning)] border-amber-200',
  danger: 'bg-red-50 text-[var(--danger)] border-red-200',
  info: 'bg-sky-50 text-[var(--info)] border-sky-200',
  coral: 'bg-[var(--coral)] text-white border-transparent',
};

export function Badge({
  tone = 'neutral',
  className = '',
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${toneMap[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
