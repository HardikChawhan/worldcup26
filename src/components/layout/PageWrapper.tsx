import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface PageWrapperProps {
  children: ReactNode;
  /** Optional extra classes applied to the inner container */
  className?: string;
  /** Disable the max-width constraint (e.g. for full-bleed pages) */
  fullWidth?: boolean;
}

// Page transition variants
const pageVariants = {
  initial: { opacity: 0, y: 18 },
  enter: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

const pageTransition = {
  duration: 0.32,
  ease: [0.22, 1, 0.36, 1] as const,
};

/**
 * PageWrapper
 *
 * Wraps every page with:
 * - Framer Motion fade + slide entry/exit animation
 * - A consistent top-padding that clears the fixed Navbar (h-16 = 4rem)
 * - A responsive max-width container (7xl → 1280px) with horizontal padding
 * - A subtle background dot-grid pattern layered on top of the global bg
 */
export function PageWrapper({ children, className = '', fullWidth = false }: PageWrapperProps) {
  return (
    // Outer shell handles the page-level bg pattern
    <div className="relative min-h-screen bg-[#060B14] overflow-x-hidden">
      {/* Subtle dot-grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: `radial-gradient(circle, rgba(255,184,0,0.06) 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
        }}
      />

      {/* Ambient glow blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full z-0"
        style={{
          background:
            'radial-gradient(circle, rgba(255,184,0,0.04) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-60 w-[500px] h-[500px] rounded-full z-0"
        style={{
          background:
            'radial-gradient(circle, rgba(59,130,246,0.04) 0%, transparent 70%)',
        }}
      />

      {/* Animated page content */}
      <motion.main
        variants={pageVariants}
        initial="initial"
        animate="enter"
        exit="exit"
        transition={pageTransition}
        className="relative z-10"
      >
        {/* Navbar height offset: pt-16 (64px) + extra breathing room */}
        <div
          className={`pt-20 pb-12 min-h-screen ${
            fullWidth
              ? 'px-0'
              : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
          } ${className}`}
        >
          {children}
        </div>
      </motion.main>
    </div>
  );
}

export default PageWrapper;
