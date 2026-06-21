import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  size?: ModalSize;
  /** When true, clicking the backdrop does NOT close the modal */
  persistent?: boolean;
  /** Custom header content (replaces default title + close) */
  header?: React.ReactNode;
  /** Footer content */
  footer?: React.ReactNode;
  className?: string;
}

// ─── Size Map ─────────────────────────────────────────────────────────────────

const sizeMap: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-[95vw] min-h-[80vh]',
};

// ─── Animation Variants ───────────────────────────────────────────────────────

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.25, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
};

const panelVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 32,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 360,
      damping: 30,
      mass: 0.8,
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    scale: 0.96,
    transition: { duration: 0.18, ease: 'easeIn' },
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  persistent = false,
  header,
  footer,
  className,
}) => {
  // Keyboard accessibility: close on Escape
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !persistent) {
        onClose();
      }
    },
    [onClose, persistent]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Lock body scroll
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen, handleKeyDown]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !persistent) {
      onClose();
    }
  };

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="modal-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-[900]"
            style={{
              background: 'rgba(6, 11, 20, 0.80)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }}
            onClick={handleBackdropClick}
            aria-hidden="true"
          />

          {/* Scroll container */}
          <div
            className="fixed inset-0 z-[1000] flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? 'modal-title' : undefined}
            onClick={handleBackdropClick}
          >
            {/* Panel */}
            <motion.div
              key="modal-panel"
              variants={panelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className={cn(
                'relative w-full my-auto',
                // Glass panel base
                'bg-[#0D1526]',
                'border border-[rgba(255,255,255,0.10)]',
                'rounded-[20px]',
                'shadow-[0_24px_80px_rgba(0,0,0,0.70),0_0_0_1px_rgba(255,255,255,0.06)]',
                'overflow-hidden',
                sizeMap[size],
                className
              )}
            >
              {/* Top gold accent line */}
              <div
                className="absolute top-0 left-0 right-0 h-[1px]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,184,0,0.5) 30%, rgba(255,184,0,0.8) 50%, rgba(255,184,0,0.5) 70%, transparent 100%)',
                }}
                aria-hidden="true"
              />

              {/* Header */}
              {header ?? (
                <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-[rgba(255,255,255,0.06)]">
                  <div className="min-w-0 flex-1">
                    {title && (
                      <h2
                        id="modal-title"
                        className="text-xl font-semibold text-[#F0F4FF] leading-snug"
                      >
                        {title}
                      </h2>
                    )}
                    {description && (
                      <p className="text-sm text-[#8A9BB8] mt-1 leading-relaxed">{description}</p>
                    )}
                  </div>

                  {/* Close button */}
                  <motion.button
                    type="button"
                    onClick={onClose}
                    whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.10)' }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ duration: 0.15 }}
                    className={cn(
                      'shrink-0 w-8 h-8 rounded-[6px]',
                      'flex items-center justify-center',
                      'text-[#8A9BB8] hover:text-[#F0F4FF]',
                      'bg-transparent',
                      'border border-transparent',
                      'transition-colors duration-150',
                      'cursor-pointer'
                    )}
                    aria-label="Close modal"
                  >
                    <X size={16} strokeWidth={2} />
                  </motion.button>
                </div>
              )}

              {/* Body */}
              <div className="px-6 py-5">{children}</div>

              {/* Footer */}
              {footer && (
                <div className="px-6 pb-6 pt-4 border-t border-[rgba(255,255,255,0.06)]">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Modal;
