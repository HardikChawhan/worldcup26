import React, { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/utils/cn';

// ─── Types ────────────────────────────────────────────────────────────────────

export type CardVariant = 'default' | 'gold' | 'elevated';

export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'ref'> {
  variant?: CardVariant;
  glow?: boolean;
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
  as?: 'div' | 'article' | 'section';
}

// ─── Variant Styles ───────────────────────────────────────────────────────────

const variantStyles: Record<CardVariant, string> = {
  default: [
    'bg-[rgba(255,255,255,0.04)]',
    'border border-[rgba(255,255,255,0.08)]',
    'backdrop-blur-[16px]',
    'rounded-[14px]',
  ].join(' '),

  gold: [
    'bg-gradient-to-br from-[rgba(255,184,0,0.08)] to-[rgba(255,184,0,0.04)]',
    'border border-[rgba(255,184,0,0.30)]',
    'backdrop-blur-[16px]',
    'rounded-[14px]',
  ].join(' '),

  elevated: [
    'bg-[rgba(255,255,255,0.10)]',
    'border border-[rgba(255,255,255,0.14)]',
    'backdrop-blur-[24px]',
    'rounded-[20px]',
    'shadow-[0_16px_48px_rgba(0,0,0,0.50)]',
  ].join(' '),
};

const glowStyles: Record<CardVariant, string> = {
  default: 'shadow-[0_0_20px_rgba(255,184,0,0.15),0_0_40px_rgba(255,184,0,0.06)]',
  gold: 'shadow-[0_0_30px_rgba(255,184,0,0.25),0_0_60px_rgba(255,184,0,0.10)]',
  elevated: 'shadow-[0_0_30px_rgba(255,184,0,0.20),0_16px_48px_rgba(0,0,0,0.50)]',
};

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-7',
};

// ─── Hover Animation Variants ─────────────────────────────────────────────────

const hoverVariants = {
  default: {
    rest: { y: 0, scale: 1 },
    hover: { y: -3, scale: 1.005, transition: { type: 'spring' as const, stiffness: 300, damping: 20 } },
  },
  gold: {
    rest: { y: 0, scale: 1 },
    hover: { y: -4, scale: 1.008, transition: { type: 'spring' as const, stiffness: 280, damping: 18 } },
  },
  elevated: {
    rest: { y: 0, scale: 1 },
    hover: {
      y: -5,
      scale: 1.01,
      transition: { type: 'spring' as const, stiffness: 400, damping: 25 },
    },
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      glow = false,
      hoverable = false,
      padding = 'md',
      className,
      children,
      ...rest
    },
    ref
  ) => {
    const motionProps: HTMLMotionProps<'div'> = hoverable
      ? {
          initial: 'rest',
          whileHover: 'hover',
          variants: hoverVariants[variant],
        }
      : {};

    return (
      <motion.div
        ref={ref}
        {...motionProps}
        className={cn(
          'relative overflow-hidden',
          variantStyles[variant],
          paddingStyles[padding],
          glow && glowStyles[variant],
          hoverable && 'cursor-pointer',
          // Smooth transition for non-motion properties
          'transition-colors duration-200',
          className
        )}
        {...(rest as HTMLMotionProps<'div'>)}
      >
        {/* Gold shimmer strip at top for 'gold' variant */}
        {variant === 'gold' && (
          <div
            className="absolute top-0 left-0 right-0 h-[1px]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,184,0,0.6) 50%, transparent 100%)',
            }}
            aria-hidden="true"
          />
        )}

        {/* Content */}
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

// ─── Sub-components ───────────────────────────────────────────────────────────

export interface CardHeaderProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  description,
  action,
  className,
  children,
}) => {
  if (children) {
    return <div className={cn('mb-4', className)}>{children}</div>;
  }

  return (
    <div className={cn('flex items-start justify-between gap-4 mb-4', className)}>
      <div className="min-w-0 flex-1">
        {title && (
          <h3 className="text-base font-semibold text-[#F0F4FF] leading-snug truncate">{title}</h3>
        )}
        {description && (
          <p className="text-sm text-[#8A9BB8] mt-0.5 leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export interface CardBodyProps {
  className?: string;
  children?: React.ReactNode;
}

export const CardBody: React.FC<CardBodyProps> = ({ className, children }) => (
  <div className={cn('', className)}>{children}</div>
);

export interface CardFooterProps {
  className?: string;
  children?: React.ReactNode;
}

export const CardFooter: React.FC<CardFooterProps> = ({ className, children }) => (
  <div
    className={cn(
      'mt-4 pt-4 border-t border-[rgba(255,255,255,0.06)]',
      'flex items-center justify-between gap-3',
      className
    )}
  >
    {children}
  </div>
);

export default Card;
