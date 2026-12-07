import React from 'react';
import { cn } from '../../utils/cn';

const variants = {
  indigo: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  neutral: 'bg-slate-800 text-slate-200 border-slate-700',
  success: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  error: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  info: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
};

const sizes = {
  sm: 'px-2 py-0.5 text-xs font-medium',
  md: 'px-2.5 py-1 text-xs font-semibold',
  lg: 'px-3 py-1.5 text-sm font-semibold',
};

export const Badge = ({
  children,
  variant = 'indigo',
  size = 'md',
  icon: Icon,
  className,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border tracking-wide transition-colors',
        variants[variant] || variants.indigo,
        sizes[size] || sizes.md,
        className
      )}
      {...props}
    >
      {Icon && <Icon className="w-3 h-3 shrink-0" />}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
