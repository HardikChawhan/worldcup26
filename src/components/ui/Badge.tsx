import React from 'react';
import { cn } from '@/utils/cn';

// ─── Types ────────────────────────────────────────────────────────────────────

export type BadgeVariant = 'success' | 'error' | 'warning' | 'info' | 'gold' | 'muted';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

// ─── Variant Styles ───────────────────────────────────────────────────────────

const variantStyles: Record<BadgeVariant, { badge: string; dot: string }> = {
  success: {
    badge:
      'bg-[rgba(34,197,94,0.12)] text-[#22C55E] border border-[rgba(34,197,94,0.25)]',
    dot: 'bg-[#22C55E]',
  },
  error: {
    badge:
      'bg-[rgba(239,68,68,0.12)] text-[#EF4444] border border-[rgba(239,68,68,0.25)]',
    dot: 'bg-[#EF4444]',
  },
  warning: {
    badge:
      'bg-[rgba(245,158,11,0.12)] text-[#F59E0B] border border-[rgba(245,158,11,0.25)]',
    dot: 'bg-[#F59E0B]',
  },
  info: {
    badge:
      'bg-[rgba(59,130,246,0.12)] text-[#3B82F6] border border-[rgba(59,130,246,0.25)]',
    dot: 'bg-[#3B82F6]',
  },
  gold: {
    badge:
      'bg-[rgba(255,184,0,0.12)] text-[#FFB800] border border-[rgba(255,184,0,0.30)]',
    dot: 'bg-[#FFB800]',
  },
  muted: {
    badge:
      'bg-[rgba(255,255,255,0.06)] text-[#8A9BB8] border border-[rgba(255,255,255,0.10)]',
    dot: 'bg-[#8A9BB8]',
  },
};

const sizeStyles: Record<BadgeSize, { badge: string; dot: string }> = {
  sm: {
    badge: 'text-[10px] font-semibold tracking-wide px-1.5 py-0.5 rounded-[4px] gap-1',
    dot: 'w-1.5 h-1.5 rounded-full',
  },
  md: {
    badge: 'text-xs font-semibold tracking-wide px-2.5 py-1 rounded-[6px] gap-1.5',
    dot: 'w-2 h-2 rounded-full',
  },
};

// ─── Dot animation (pulsing for active/live indicators) ───────────────────────

const PULSE_VARIANTS: BadgeVariant[] = ['success', 'error', 'warning'];

// ─── Component ────────────────────────────────────────────────────────────────

export const Badge: React.FC<BadgeProps> = ({
  variant = 'muted',
  size = 'md',
  dot = false,
  children,
  className,
}) => {
  const styles = variantStyles[variant];
  const sizes = sizeStyles[size];
  const shouldPulse = dot && PULSE_VARIANTS.includes(variant);

  return (
    <span
      className={cn(
        'inline-flex items-center uppercase',
        styles.badge,
        sizes.badge,
        className
      )}
    >
      {dot && (
        <span className={cn('relative shrink-0', sizes.dot)}>
          <span
            className={cn('absolute inset-0 rounded-full', styles.dot)}
            style={
              shouldPulse
                ? {
                    animation: 'gold-ring-pulse 2s ease-out infinite',
                  }
                : undefined
            }
          />
          <span className={cn('relative block rounded-full', styles.dot, sizes.dot)} />
        </span>
      )}
      {children}
    </span>
  );
};

// ─── Preset Badges ────────────────────────────────────────────────────────────

export const LiveBadge: React.FC<{ className?: string }> = ({ className }) => (
  <Badge variant="success" size="sm" dot className={className}>
    Live
  </Badge>
);

export const PredictionBadge: React.FC<{ className?: string }> = ({ className }) => (
  <Badge variant="gold" size="sm" className={className}>
    Prediction
  </Badge>
);

export const LockedBadge: React.FC<{ className?: string }> = ({ className }) => (
  <Badge variant="muted" size="sm" className={className}>
    Locked
  </Badge>
);

export default Badge;
