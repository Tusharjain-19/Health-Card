import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#0C594B] text-white hover:bg-[#09463B] shadow-sm border border-[#0C594B]',
  secondary:
    'bg-white text-[#111C1A] border border-[#D4CFC2] hover:bg-[#EFECE4] shadow-2xs',
  ghost:
    'bg-transparent text-[#111C1A] hover:bg-[#EFECE4] border border-transparent',
  danger:
    'bg-[#B91C1C] text-white hover:bg-[#991B1B] shadow-sm border border-[#B91C1C]',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-9 px-4 text-sm rounded-lg',
  md: 'h-11 px-5 text-sm rounded-xl',
  lg: 'h-12 px-6 text-[15px] rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`hc-transition inline-flex items-center justify-center gap-2 font-semibold cursor-pointer select-none active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
