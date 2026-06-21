import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';

// ─── Loading spinner shown while Firebase auth initializes ────────────────────

function AuthSpinner() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#060B14] z-50">
      {/* Pulsing logo */}
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative w-16 h-16 flex items-center justify-center mb-6"
      >
        {/* Glow ring */}
        <motion.div
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-full bg-[#FFB800]/20 blur-lg"
        />
        <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#FFB800]/20 to-[#FF6B00]/10 border border-[#FFB800]/30 flex items-center justify-center">
          <Trophy size={28} className="text-[#FFB800]" />
        </div>
      </motion.div>

      {/* Spinning ring */}
      <div className="relative w-10 h-10 mb-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#FFB800] border-r-[#FFB800]/40"
        />
      </div>

      <p className="text-white/40 text-sm tracking-widest uppercase">
        Loading…
      </p>
    </div>
  );
}

// ─── ProtectedRoute ────────────────────────────────────────────────────────────

/**
 * Wraps any route that requires authentication.
 *
 * - Renders a full-screen spinner while `isInitialized` is false
 *   (Firebase auth state hasn't resolved yet)
 * - Redirects to /login if the user is not authenticated
 * - Renders children otherwise
 */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isInitialized } = useAuthStore();

  if (!isInitialized) {
    return <AuthSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;
