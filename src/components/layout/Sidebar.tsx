import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Home,
  Calendar,
  BarChart3,
  User,
  Settings,
  LogOut,
  X,
  Shield,
  Coins,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { useBalance } from '@/hooks/useBalance';
import { useNavigate } from 'react-router-dom';

// ─── Nav item type ────────────────────────────────────────────────────────────

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', icon: <Home size={18} />, end: true },
  { label: 'Predictions', to: '/predictions', icon: <Calendar size={18} /> },
  { label: 'Bracket', to: '/bracket', icon: <Trophy size={18} /> },
  { label: 'Insights', to: '/insights', icon: <BarChart3 size={18} /> },
  { label: 'Profile', to: '/profile', icon: <User size={18} /> },
  { label: 'Settings', to: '/settings', icon: <Settings size={18} /> },
];

// ─── Sidebar backdrop ─────────────────────────────────────────────────────────

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

// ─── Sidebar panel ────────────────────────────────────────────────────────────

const panelVariants = {
  hidden: { x: '-100%' },
  visible: { x: 0 },
  exit: { x: '-100%' },
};

// ─── Sidebar component ────────────────────────────────────────────────────────

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const { user, isAdmin, logout } = useAuthStore();
  const { balance } = useBalance();
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, setSidebarOpen]);

  // Trap focus / prevent body scroll when open
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  // Close on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSidebarOpen]);

  const close = () => setSidebarOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate('/login');
  };

  const formattedBalance = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(balance);

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          {/* ── Backdrop ── */}
          <motion.div
            key="sidebar-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={close}
            aria-hidden="true"
          />

          {/* ── Slide-out panel ── */}
          <motion.div
            key="sidebar-panel"
            ref={sidebarRef}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ type: 'spring', stiffness: 320, damping: 38 }}
            className="fixed inset-y-0 left-0 z-50 w-72 flex flex-col bg-[#060B14]/95 backdrop-blur-2xl border-r border-white/8 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            {/* ── Header ── */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/8">
              {/* Logo */}
              <div className="flex items-center gap-2">
                <div className="relative w-8 h-8 flex items-center justify-center">
                  <div className="absolute inset-0 bg-[#FFB800]/20 rounded-lg blur-sm" />
                  <Trophy size={16} className="relative text-[#FFB800]" />
                </div>
                <div className="flex flex-col leading-none">
                  <span
                    className="font-black text-base tracking-widest text-white uppercase"
                    style={{ fontFamily: "'Bebas Neue', system-ui, sans-serif" }}
                  >
                    World Cup
                  </span>
                  <span
                    className="font-black text-[10px] tracking-[0.4em] text-[#FFB800] uppercase -mt-0.5"
                    style={{ fontFamily: "'Bebas Neue', system-ui, sans-serif" }}
                  >
                    Oracle
                  </span>
                </div>
              </div>

              {/* Close button */}
              <button
                onClick={close}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-all"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* ── User info ── */}
            {user && (
              <div className="mx-4 mt-4 p-4 rounded-xl bg-white/4 border border-white/8">
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#FFB800] to-[#FF6B00] flex items-center justify-center">
                        <span className="text-sm font-bold text-[#060B14]">
                          {initials}
                        </span>
                      </div>
                    )}
                    {isAdmin && (
                      <div className="absolute inset-0 rounded-full ring-2 ring-[#FFB800]" />
                    )}
                  </div>

                  {/* Name & email */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-white truncate">
                        {user.displayName}
                      </p>
                      {isAdmin && (
                        <Shield size={11} className="text-[#FFB800] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-white/40 truncate mt-0.5">
                      {user.email}
                    </p>
                  </div>
                </div>

                {/* Balance row */}
                <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-white/8">
                  <Coins size={13} className="text-[#FFB800]" />
                  <span className="text-xs text-white/60">Balance</span>
                  <span className="ml-auto text-sm font-bold text-[#FFB800] tabular-nums">
                    {formattedBalance}
                  </span>
                </div>
              </div>
            )}

            {/* ── Navigation links ── */}
            <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
              {NAV_ITEMS.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.2 }}
                >
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                       ${isActive
                         ? 'bg-[#FFB800]/12 border border-[#FFB800]/25 text-[#FFB800]'
                         : 'text-white/60 hover:text-white hover:bg-white/6 border border-transparent'
                       }`
                    }
                  >
                    {item.icon}
                    {item.label}
                  </NavLink>
                </motion.div>
              ))}

              {/* Admin panel link */}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: NAV_ITEMS.length * 0.05, duration: 0.2 }}
                >
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                       ${isActive
                         ? 'bg-[#FFB800]/12 border border-[#FFB800]/25 text-[#FFB800]'
                         : 'text-[#FFB800]/70 hover:text-[#FFB800] hover:bg-[#FFB800]/8 border border-transparent'
                       }`
                    }
                  >
                    <Shield size={18} />
                    Admin Panel
                  </NavLink>
                </motion.div>
              )}
            </nav>

            {/* ── Footer: logout ── */}
            {user && (
              <div className="px-4 pb-6 border-t border-white/8 pt-4">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent transition-all duration-200"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default Sidebar;
