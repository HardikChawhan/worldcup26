import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils/cn';

// ─── Types ────────────────────────────────────────────────────────────────────

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface SpinnerProps {
  size?: SpinnerSize;
  label?: string;
  className?: string;
}

export interface SpinnerOverlayProps {
  visible: boolean;
  label?: string;
}

// ─── Size Map ─────────────────────────────────────────────────────────────────

const sizeMap: Record<SpinnerSize, { outer: string; stroke: number; r: number; label: string }> = {
  xs: { outer: 'w-4 h-4', stroke: 2, r: 6, label: 'text-[10px]' },
  sm: { outer: 'w-6 h-6', stroke: 2, r: 9, label: 'text-xs' },
  md: { outer: 'w-10 h-10', stroke: 2.5, r: 15, label: 'text-sm' },
  lg: { outer: 'w-14 h-14', stroke: 3, r: 21, label: 'text-base' },
  xl: { outer: 'w-20 h-20', stroke: 3.5, r: 30, label: 'text-lg' },
};

// ─── Spinner Component ────────────────────────────────────────────────────────

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', label, className }) => {
  const { outer, stroke, r, label: labelSize } = sizeMap[size];

  // SVG circle circumference for dash-array
  const circumference = 2 * Math.PI * r;
  const dash = circumference * 0.75; // 75% arc
  const gap = circumference * 0.25; // 25% gap

  return (
    <div
      className={cn('inline-flex flex-col items-center justify-center gap-2', className)}
      role="status"
      aria-label={label ?? 'Loading…'}
    >
      <motion.svg
        className={cn('shrink-0', outer)}
        viewBox={`0 0 ${(r + stroke) * 2 + 2} ${(r + stroke) * 2 + 2}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{ rotate: 360 }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: 'center' }}
      >
        {/* Track ring */}
        <circle
          cx={(r + stroke) + 1}
          cy={(r + stroke) + 1}
          r={r}
          stroke="rgba(255,184,0,0.12)"
          strokeWidth={stroke}
          fill="none"
        />

        {/* Animated gold arc */}
        <circle
          cx={(r + stroke) + 1}
          cy={(r + stroke) + 1}
          r={r}
          stroke="url(#gold-gradient)"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${gap}`}
          style={{ transformOrigin: 'center', transform: 'rotate(-90deg)' }}
        />

        {/* Gold gradient definition */}
        <defs>
          <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#FFB800" stopOpacity="0.3" />
          </linearGradient>
        </defs>
      </motion.svg>

      {label && (
        <span className={cn('text-[#8A9BB8] font-medium', labelSize)}>{label}</span>
      )}
    </div>
  );
};

// ─── Full-page Overlay Spinner ────────────────────────────────────────────────

export const SpinnerOverlay: React.FC<SpinnerOverlayProps> = ({ visible, label }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="spinner-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[1050] flex flex-col items-center justify-center"
          style={{
            background: 'rgba(6, 11, 20, 0.85)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
          role="status"
          aria-label={label ?? 'Loading page…'}
        >
          {/* Outer glow ring */}
          <div className="relative">
            <div
              className="absolute inset-0 rounded-full"
              style={{
                boxShadow: '0 0 40px rgba(255,184,0,0.20), 0 0 80px rgba(255,184,0,0.08)',
                animation: 'pulse-gold 2s ease-in-out infinite',
              }}
              aria-hidden="true"
            />
            <Spinner size="xl" />
          </div>

          {label && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mt-5 text-sm text-[#8A9BB8] font-medium tracking-wide"
            >
              {label}
            </motion.p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ─── Inline Loading Row ───────────────────────────────────────────────────────

export interface LoadingRowProps {
  label?: string;
  size?: SpinnerSize;
  className?: string;
}

export const LoadingRow: React.FC<LoadingRowProps> = ({
  label = 'Loading…',
  size = 'sm',
  className,
}) => (
  <div
    className={cn('flex items-center justify-center gap-2.5 py-8 text-[#8A9BB8]', className)}
    role="status"
  >
    <Spinner size={size} />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export default Spinner;
