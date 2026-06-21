import React, { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof HTMLMotionProps<'button'>> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  children?: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

// ─── Variant Styles ───────────────────────────────────────────────────────────

const variantStyles: Record<ButtonVariant, string> = {
  primary: [
    'bg-[#FFB800] text-[#060B14]',
    'border border-[#FFB800]',
    'font-semibold',
    'hover:bg-[#FFD700] hover:border-[#FFD700]',
    'shadow-[0_0_20px_rgba(255,184,0,0.20)]',
    'hover:shadow-[0_0_30px_rgba(255,184,0,0.40)]',
    'disabled:bg-[#4A5B78] disabled:border-[#4A5B78] disabled:shadow-none disabled:text-[#2E3F5C]',
  ].join(' '),

  secondary: [
    'bg-[rgba(255,255,255,0.04)] text-[#F0F4FF]',
    'border border-[rgba(255,184,0,0.30)]',
    'font-medium',
    'backdrop-blur-md',
    'hover:bg-[rgba(255,255,255,0.08)] hover:border-[rgba(255,184,0,0.55)]',
    'hover:shadow-[0_0_16px_rgba(255,184,0,0.15)]',
    'disabled:opacity-40 disabled:cursor-not-allowed',
  ].join(' '),

  ghost: [
    'bg-transparent text-[#F0F4FF]',
    'border border-transparent',
    'font-medium',
    'hover:bg-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.08)]',
    'disabled:opacity-40 disabled:cursor-not-allowed',
  ].join(' '),

  danger: [
    'bg-[rgba(239,68,68,0.12)] text-[#EF4444]',
    'border border-[rgba(239,68,68,0.30)]',
    'font-medium',
    'hover:bg-[rgba(239,68,68,0.20)] hover:border-[rgba(239,68,68,0.55)]',
    'hover:shadow-[0_0_16px_rgba(239,68,68,0.20)]',
    'disabled:opacity-40 disabled:cursor-not-allowed',
  ].join(' '),
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-[6px] gap-1.5',
  md: 'h-10 px-5 text-sm rounded-[8px] gap-2',
  lg: 'h-12 px-7 text-base rounded-[10px] gap-2.5',
};

const iconSizes: Record<ButtonSize, string> = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

// ─── Component ────────────────────────────────────────────────────────────────

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      children,
      className,
      onClick,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        onClick={onClick}
        whileHover={isDisabled ? {} : { scale: 1.02 }}
        whileTap={isDisabled ? {} : { scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={cn(
          'relative inline-flex items-center justify-center',
          'select-none cursor-pointer',
          'transition-all duration-200',
          'overflow-hidden',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          isDisabled && 'cursor-not-allowed',
          className
        )}
        {...(rest as HTMLMotionProps<'button'>)}
      >
        {/* Shimmer overlay for primary variant */}
        {variant === 'primary' && !isDisabled && (
          <motion.span
            className="absolute inset-0 w-full h-full"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
              backgroundSize: '200% 100%',
            }}
            animate={{ backgroundPosition: ['200% center', '-200% center'] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
          />
        )}

        {/* Content */}
        <span className="relative flex items-center justify-center gap-[inherit]">
          {/* Left icon or loading spinner */}
          {loading ? (
            <Loader2
              className={cn('animate-spin shrink-0', iconSizes[size])}
              aria-hidden="true"
            />
          ) : (
            icon &&
            iconPosition === 'left' && (
              <span className={cn('shrink-0', iconSizes[size])}>{icon}</span>
            )
          )}

          {/* Label */}
          {children && <span>{children}</span>}

          {/* Right icon */}
          {!loading && icon && iconPosition === 'right' && (
            <span className={cn('shrink-0', iconSizes[size])}>{icon}</span>
          )}
        </span>
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
