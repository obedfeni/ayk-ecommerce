import { type InputHTMLAttributes, forwardRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-sm font-semibold mb-1.5 text-ayk-text">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ayk-text-muted">{icon}</span>}
        <input
          ref={ref}
          className={cn(
            'w-full rounded-xl border px-4 py-3 text-sm text-ayk-text bg-white transition-all',
            'focus:outline-none focus:ring-2 focus:ring-ayk-primary/30 focus:border-ayk-primary',
            'placeholder:text-ayk-text-muted',
            icon && 'pl-10',
            error ? 'border-red-400 bg-red-50' : 'border-ayk-border',
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';
