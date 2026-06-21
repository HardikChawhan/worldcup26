import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Home,
  Calendar,
  BarChart3,
  User,
  Settings,
  LogOut,
  Menu,
  Shield,
  Coins,
  ChevronDown,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { useBalance } from '@/hooks/useBalance';

// ─── Nav link definitions ─────────────────────────────────────────────────────

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', icon: <Home size={16} /> },
  { label: 'Predictions', to: '/predictions', icon: <Calendar size={16} /> },
  { label: 'Bracket', to: '/bracket', icon: <Trophy size={16} /> },
  { label: 'Insights', to: '/insights', icon: <BarChart3 size={16} /> },
  { label: 'Profile', to: '/profile', icon: <User size={16} /> },
];

// ─── Balance widget ───────────────────────────────────────────────────────────

function BalanceWidget() {
  const { balance } = useBalance();

  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(balance);

  return (
    <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#FFB800]/30 bg-[#FFB800]/10 backdrop-blur-sm">
      <Coins size={14} className="text-[#FFB800]" />
      <span className="text-[#FFB800] font-semibold text-sm tabular-nums">
        {formatted}
      </span>
    </div>
  );
}

// ─── User avatar dropdown ────────────────────────────────────────────────────

function UserMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { user, isAdmin, logout } = useAuthStore();
  const navigate = useNavigate();

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login');
  };

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  return (
    <div ref={menuRef} className="relative">
      {/* Trigger button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full pl-1 pr-2.5 py-1 border border-white/10 hover:border-[#FFB800]/40 bg-white/5 hover:bg-white/10 transition-all duration-200 group"
        aria-expanded={open}
        aria-haspopup="true"
      >
        {/* Avatar */}
        <div className="relative w-7 h-7 rounded-full flex items-center justify-center overflow-hidden">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#FFB800] to-[#FF6B00] flex items-center justify-center">
              <span className="text-[10px] font-bold text-[#060B14]">
                {initials}
              </span>
            </div>
          )}
          {/* Admin ring */}
          {isAdmin && (
            <div className="absolute inset-0 rounded-full ring-2 ring-[#FFB800]" />
          )}
        </div>

        {/* Name – hidden on small screens */}
        <span className="hidden md:block text-sm font-medium text-white/80 group-hover:text-white transition-colors max-w-[96px] truncate">
          {user?.displayName ?? 'User'}
        </span>

        <ChevronDown
          size={14}
          className={`text-white/50 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 mt-2 w-52 rounded-xl border border-white/10 bg-[#0D1524]/90 backdrop-blur-xl shadow-2xl overflow-hidden z-50"
          >
            {/* User info header */}
            <div className="px-4 py-3 border-b border-white/10">
              <p className="text-sm font-semibold text-white truncate">
                {user?.displayName ?? 'Unknown'}
              </p>
              <p className="text-xs text-white/50 truncate mt-0.5">
                {user?.email ?? ''}
              </p>
              {isAdmin && (
                <div className="flex items-center gap-1 mt-1.5">
                  <Shield size={11} className="text-[#FFB800]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFB800]">
                    Admin
                  </span>
                </div>
              )}
            </div>

            {/* Menu items */}
            <div className="py-1">
              <DropdownItem
                icon={<User size={14} />}
                label="Profile"
                onClick={() => { navigate('/profile'); setOpen(false); }}
              />
              <DropdownItem
                icon={<Settings size={14} />}
                label="Settings"
                onClick={() => { navigate('/settings'); setOpen(false); }}
              />
              {isAdmin && (
                <DropdownItem
                  icon={<Shield size={14} />}
                  label="Admin Panel"
                  onClick={() => { navigate('/admin'); setOpen(false); }}
                  gold
                />
              )}
            </div>

            {/* Logout */}
            <div className="border-t border-white/10 py-1">
              <DropdownItem
                icon={<LogOut size={14} />}
                label="Sign Out"
                onClick={handleLogout}
                danger
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface DropdownItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
  gold?: boolean;
}

function DropdownItem({ icon, label, onClick, danger, gold }: DropdownItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors duration-150
        ${danger
          ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300'
          : gold
          ? 'text-[#FFB800] hover:bg-[#FFB800]/10'
          : 'text-white/70 hover:text-white hover:bg-white/5'
        }`}
    >
      {icon}
      {label}
    </button>
  );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export function Navbar() {
  const { toggleSidebar } = useUIStore();
  const { user, isAdmin } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);

  // Enhance glass effect on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#060B14]/85 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.5)] border-b border-white/8'
          : 'bg-[#060B14]/60 backdrop-blur-md border-b border-white/5'
      }`}
    >
      <nav className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

        {/* ── Left: Logo ── */}
        <NavLink
          to="/"
          className="flex items-center gap-2 shrink-0 group"
          aria-label="World Cup Oracle – Home"
        >
          <div className="relative w-8 h-8 flex items-center justify-center">
            <div className="absolute inset-0 bg-[#FFB800]/20 rounded-lg blur-sm group-hover:bg-[#FFB800]/30 transition-colors" />
            <Trophy size={18} className="relative text-[#FFB800]" />
          </div>
          <div className="flex flex-col leading-none">
            <span
              className="font-black text-lg tracking-widest text-white uppercase"
              style={{ fontFamily: "'Bebas Neue', system-ui, sans-serif" }}
            >
              World Cup
            </span>
            <span
              className="font-black text-[11px] tracking-[0.4em] text-[#FFB800] uppercase -mt-0.5"
              style={{ fontFamily: "'Bebas Neue', system-ui, sans-serif" }}
            >
              Oracle
            </span>
          </div>
          {isAdmin && (
            <div className="hidden sm:flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded bg-[#FFB800]/15 border border-[#FFB800]/30">
              <Shield size={10} className="text-[#FFB800]" />
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#FFB800]">
                Admin
              </span>
            </div>
          )}
        </NavLink>

        {/* ── Center: Nav links (desktop) ── */}
        {user && (
          <div className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                   ${isActive
                     ? 'text-[#FFB800]'
                     : 'text-white/60 hover:text-white/90 hover:bg-white/5'
                   }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.icon}
                    {item.label}
                    {isActive && (
                      <motion.div
                        layoutId="navbar-active-pill"
                        className="absolute inset-0 rounded-lg bg-[#FFB800]/10 border border-[#FFB800]/25"
                        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        )}

        {/* ── Right: Balance + User menu + Mobile menu button ── */}
        <div className="flex items-center gap-2.5">
          {user && <BalanceWidget />}

          {user ? (
            <UserMenu />
          ) : (
            <NavLink
              to="/login"
              className="hidden sm:flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#FFB800] hover:bg-[#FFB800]/90 text-[#060B14] text-sm font-bold transition-colors duration-200"
            >
              Sign In
            </NavLink>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={toggleSidebar}
            className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all duration-200"
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>
        </div>
      </nav>
    </motion.header>
  );
}

export default Navbar;
