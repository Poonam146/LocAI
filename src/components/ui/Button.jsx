import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const variants = {
  primary: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 focus-visible:ring-indigo-500',
  secondary: 'bg-slate-800 text-indigo-300 hover:bg-slate-700 hover:text-white border border-slate-700/80 focus-visible:ring-indigo-500',
  outline: 'border border-slate-700/80 bg-slate-900/80 text-slate-200 hover:bg-slate-800 hover:text-white hover:border-slate-600 focus-visible:ring-indigo-500',
  ghost: 'text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:ring-indigo-500',
  danger: 'bg-rose-600 hover:bg-rose-500 text-white focus-visible:ring-rose-500',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs font-medium rounded-lg gap-1.5 min-h-[36px]',
  md: 'px-4 py-2 text-sm font-medium rounded-xl gap-2 min-h-[42px]',
  lg: 'px-5 py-2.5 text-base font-semibold rounded-xl gap-2.5 min-h-[48px]',
};

export const Button = React.forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      className,
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-60 disabled:pointer-events-none active:scale-[0.98] cursor-pointer select-none',
          variants[variant] || variants.primary,
          sizes[size] || sizes.md,
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : LeftIcon ? (
          <LeftIcon className="w-4 h-4 shrink-0" />
        ) : null}

        <span>{children}</span>

        {!isLoading && RightIcon ? (
          <RightIcon className="w-4 h-4 shrink-0" />
        ) : null}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
