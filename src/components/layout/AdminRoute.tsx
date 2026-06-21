import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { ProtectedRoute } from './ProtectedRoute';

// ─── Unauthorized screen ──────────────────────────────────────────────────────

function UnauthorizedScreen() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#060B14] z-50 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="flex flex-col items-center text-center max-w-sm"
      >
        {/* Icon */}
        <div className="relative w-20 h-20 flex items-center justify-center mb-6">
          <div className="absolute inset-0 rounded-full bg-red-500/10 blur-xl" />
          <div className="relative w-20 h-20 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
            <Shield size={32} className="text-red-400" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-white/50 text-sm mb-6">
          This area is restricted to administrators only.
        </p>

        {/* Animated redirect countdown hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-white/30 text-xs"
        >
          Redirecting you to the home page…
        </motion.p>
      </motion.div>
    </div>
  );
}

// ─── AdminRoute ───────────────────────────────────────────────────────────────

/**
 * Extends ProtectedRoute with an admin check.
 *
 * Flow:
 * 1. ProtectedRoute handles auth initialization spinner + auth guard
 * 2. AdminRoute additionally checks `isAdmin` — redirects to / if false
 */
function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isAdmin, isInitialized } = useAuthStore();

  // Still initializing – ProtectedRoute already handles the spinner,
  // but guard against a brief flash just in case.
  if (!isInitialized) return null;

  if (!isAdmin) {
    // Show a brief unauthorized screen, then redirect
    return (
      <>
        <UnauthorizedScreen />
        <Navigate to="/" replace />
      </>
    );
  }

  return <>{children}</>;
}

export function AdminRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <AdminGuard>{children}</AdminGuard>
    </ProtectedRoute>
  );
}

export default AdminRoute;
