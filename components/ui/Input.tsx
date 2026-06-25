'use client';

import { InputHTMLAttributes, SelectHTMLAttributes, forwardRef, ReactNode } from 'react';

const inputBase = `w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-fg
  placeholder:text-fg-subtle
  focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand
  disabled:opacity-50 disabled:cursor-not-allowed`;

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => (
    <input ref={ref} className={`${inputBase} ${className}`} {...props} />
  )
);
Input.displayName = 'Input';

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className = '', children, ...props }, ref) => (
    <select ref={ref} className={`${inputBase} ${className}`} {...props}>
      {children}
    </select>
  )
);
Select.displayName = 'Select';

interface FieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, error, children }: FieldProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-fg">
        {label}
      </label>
      {children}
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}
