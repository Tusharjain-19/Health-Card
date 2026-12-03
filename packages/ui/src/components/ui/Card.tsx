import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  children: ReactNode;
}

export function Card({ glass = false, className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl ${
        glass
          ? 'glass-surface shadow-sm'
          : 'bg-white border border-[#DFDBD0] shadow-xs'
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
