import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence } from 'framer-motion';
import queryClient from '@/lib/query-client';
import { useAuth } from '@/hooks/useAuth';
import { useTournamentState } from '@/hooks/useTournamentState';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { AdminRoute } from '@/components/layout/AdminRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { ToastContainer } from '@/components/ui/Toast';
import { Spinner } from '@/components/ui/Spinner';
import { useAuthStore } from '@/stores/auth.store';

// Pages
import LoginPage from '@/pages/LoginPage';
import { HomePage } from '@/pages/HomePage';
import { MatchPredictionsPage } from '@/pages/MatchPredictionsPage';
import { BracketPage } from '@/pages/BracketPage';
import { InsightsPage } from '@/pages/InsightsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { AdminPage } from '@/pages/AdminPage';
import { TournamentRevealPage } from '@/pages/TournamentRevealPage';
import { FinalLeaderboardPage } from '@/pages/FinalLeaderboardPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login';

  return (
    <div className="min-h-screen" style={{ background: 'var(--navy-deep)' }}>
      {!isAuthPage && <Navbar />}
      {!isAuthPage && <Sidebar />}
      <ToastContainer />
      <AnimatePresence mode="wait">
        {children}
      </AnimatePresence>
    </div>
  );
}

function AppContent() {
  useAuth();
  useTournamentState();

  const { isInitialized } = useAuthStore();

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--navy-deep)' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <LayoutWrapper>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected */}
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/predictions" element={<ProtectedRoute><MatchPredictionsPage /></ProtectedRoute>} />
          <Route path="/bracket" element={<ProtectedRoute><BracketPage /></ProtectedRoute>} />
          <Route path="/insights" element={<ProtectedRoute><InsightsPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/reveal" element={<ProtectedRoute><TournamentRevealPage /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><FinalLeaderboardPage /></ProtectedRoute>} />

          {/* Admin only */}
          <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />

          {/* Fallback */}
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </LayoutWrapper>
    </BrowserRouter>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
