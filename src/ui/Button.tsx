import React from 'react';
import { cn } from '../utils';

import { motion } from 'framer-motion';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-indigo-500 hover:bg-indigo-400 text-white border-transparent shadow-md shadow-indigo-500/20 hover:shadow-indigo-400/30',
  secondary: 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10 hover:border-white/20',
  ghost: 'bg-transparent hover:bg-white/6 text-white/60 hover:text-white/90 border-transparent',
  danger: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border-rose-500/20 hover:border-rose-500/40',
  success: 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 border-emerald-500/20 hover:border-emerald-500/40',
};

const sizes: Record<ButtonSize, string> = {
  xs: 'h-6 px-2 text-xs gap-1 rounded-md',
  sm: 'h-7 px-2.5 text-xs gap-1.5 rounded-lg',
  md: 'h-8 px-3 text-sm gap-2 rounded-lg',
  lg: 'h-9 px-4 text-sm gap-2 rounded-xl',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'secondary', size = 'md', icon, iconRight, loading, fullWidth, className, children, disabled, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.96 }}
        className={cn(
          'inline-flex items-center justify-center font-medium border transition-all duration-150 cursor-pointer select-none',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          variants[variant],
          sizes[size],
          fullWidth && 'w-full',
          className
        )}
        disabled={disabled || loading}
        {...(props as React.ComponentProps<typeof motion.button>)}
      >
        {loading ? (
          <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : icon ? (
          <span className="flex-shrink-0">{icon}</span>
        ) : null}
        {children && <span>{children}</span>}
        {iconRight && <span className="flex-shrink-0 ml-auto">{iconRight}</span>}
      </motion.button>
    );
  }
);
Button.displayName = 'Button';

// ── Icon Button ─────────────────────────────────────────────────────────────

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  tooltip?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({ icon, variant = 'ghost', size = 'sm', tooltip, className, ...props }) => {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      title={tooltip}
      className={cn(
        'inline-flex items-center justify-center border transition-all duration-150 cursor-pointer',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variants[variant],
        size === 'xs' ? 'w-6 h-6 rounded-md' :
        size === 'sm' ? 'w-7 h-7 rounded-lg' :
        size === 'md' ? 'w-8 h-8 rounded-lg' :
        'w-9 h-9 rounded-xl',
        className
      )}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {icon}
    </motion.button>
  );
};
