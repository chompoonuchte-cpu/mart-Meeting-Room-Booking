import { HTMLAttributes } from 'react';

type Tone = 'success' | 'danger' | 'warning' | 'info';

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone: Tone;
}

const toneStyles: Record<Tone, string> = {
  success: 'bg-success-bg text-success border-success/20',
  danger: 'bg-danger-bg text-danger border-danger/20',
  warning: 'bg-warning-bg text-warning border-warning/20',
  info: 'bg-brand-subtle text-brand border-brand/20',
};

export function Alert({ tone, className = '', children, ...props }: AlertProps) {
  return (
    <div
      role="alert"
      className={`rounded-lg border px-4 py-3 text-sm ${toneStyles[tone]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
