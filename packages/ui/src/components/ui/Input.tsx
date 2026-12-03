import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  mono?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, mono = false, id, className = '', ...props },
  ref,
) {
  const inputId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
      >
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        className={`hc-transition h-11 w-full rounded-lg border bg-[var(--surface)] px-3.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--text-muted)]/60 ${
          error ? 'border-[var(--danger)]' : 'border-[var(--line)] hover:border-[var(--text-muted)]'
        } ${mono ? 'font-mono-num' : ''} ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[var(--text-muted)]">{hint}</p>
      ) : null}
    </div>
  );
});
