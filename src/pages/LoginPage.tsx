import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useAnimationFrame } from 'framer-motion';
import { Trophy, Mail, Lock, Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { signInWithGoogle, signInWithEmailPassword } from '@/lib/auth';

// ─── Floating Particle ────────────────────────────────────────────────────────

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  color: string;
}

function FloatingParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['rgba(255,184,0,', 'rgba(255,215,0,', 'rgba(255,140,0,'];
    particlesRef.current = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 0.5,
      speed: Math.random() * 0.4 + 0.1,
      opacity: Math.random() * 0.5 + 0.1,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    function animate() {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current.forEach((p) => {
        p.y -= p.speed;
        p.opacity += Math.sin(Date.now() * 0.001 + p.id) * 0.003;
        p.opacity = Math.max(0.05, Math.min(0.7, p.opacity));
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.opacity.toFixed(2)})`;
        ctx.fill();
      });
      animFrameRef.current = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

// ─── Google Logo SVG ──────────────────────────────────────────────────────────

function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

// ─── Shimmer Overlay ─────────────────────────────────────────────────────────

function ShimmerButton({
  children,
  onClick,
  disabled,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`relative overflow-hidden group ${className}`}
    >
      {/* Shimmer sweep */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%)',
          backgroundSize: '200% 100%',
        }}
        animate={{ backgroundPosition: ['-200% center', '200% center'] }}
        transition={{ repeat: Infinity, duration: 2.4, ease: 'linear' }}
      />
      {children}
    </button>
  );
}

// ─── Main Login Page ──────────────────────────────────────────────────────────

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const leftItemVariants = {
  hidden: { opacity: 0, x: -32 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: 'easeOut' as any } },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const { addToast } = useUIStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);

  // If already logged in, redirect
  const user = useAuthStore((s) => s.user);
  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      const u = await signInWithGoogle();
      setUser(u);
      addToast({ type: 'success', title: 'Welcome!', message: `Signed in as ${u.displayName}` });
      navigate('/');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed';
      addToast({ type: 'error', title: 'Sign-in failed', message: msg });
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setAdminLoading(true);
    try {
      const u = await signInWithEmailPassword(email.trim(), password);
      setUser(u);
      addToast({ type: 'success', title: 'Welcome, Admin!', message: `Signed in as ${u.displayName}` });
      navigate('/');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Admin sign-in failed';
      addToast({ type: 'error', title: 'Sign-in failed', message: msg });
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#060B14] overflow-hidden">

      {/* ── LEFT: Hero Panel ─────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' as any }}
        className="relative flex flex-col items-center justify-center lg:w-1/2 min-h-[320px] lg:min-h-screen overflow-hidden"
        style={{
          background:
            'linear-gradient(160deg, #060B14 0%, #0D1526 40%, #0a1220 70%, #060B14 100%)',
        }}
      >
        {/* Animated background circles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.08, 0.14, 0.08] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-[#FFB800]/20"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.05, 0.1, 0.05] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-[#FFB800]/15"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(255,184,0,0.07) 0%, transparent 70%)',
            }}
          />
        </div>

        {/* Particles */}
        <FloatingParticles />

        {/* Content */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10 flex flex-col items-center text-center px-8 py-12"
        >
          {/* Trophy */}
          <motion.div
            variants={leftItemVariants}
            animate={{
              y: [0, -12, 0],
              filter: [
                'drop-shadow(0 0 20px rgba(255,184,0,0.4))',
                'drop-shadow(0 0 40px rgba(255,184,0,0.7))',
                'drop-shadow(0 0 20px rgba(255,184,0,0.4))',
              ],
            }}
            transition={{
              y: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' },
              filter: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="mb-8"
          >
            <div className="relative">
              <div className="absolute inset-0 blur-2xl bg-[#FFB800]/20 rounded-full scale-150" />
              <Trophy size={96} className="relative text-[#FFB800]" strokeWidth={1.5} />
            </div>
          </motion.div>

          {/* Title */}
          <motion.div variants={leftItemVariants}>
            <h1
              className="text-7xl md:text-8xl lg:text-8xl text-white leading-none tracking-widest"
              style={{ fontFamily: "'Bebas Neue', sans-serif" }}
            >
              WORLD CUP
            </h1>
          </motion.div>

          <motion.div variants={leftItemVariants}>
            <h1
              className="text-7xl md:text-8xl lg:text-8xl leading-none tracking-widest"
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                background: 'linear-gradient(135deg, #FFD700 0%, #FFB800 50%, #FF8C00 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              ORACLE
            </h1>
          </motion.div>

          {/* Divider line */}
          <motion.div
            variants={leftItemVariants}
            className="my-6 w-24 h-px"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255,184,0,0.6), transparent)',
            }}
          />

          {/* Subtitle */}
          <motion.p
            variants={leftItemVariants}
            className="text-base md:text-lg text-[#8A9BB8] max-w-xs leading-relaxed"
          >
            The ultimate World Cup prediction platform. Predict, compete, and rise to the top.
          </motion.p>

          {/* Badge */}
          <motion.div
            variants={leftItemVariants}
            className="mt-8 flex items-center gap-2 px-4 py-2 rounded-full border border-[#FFB800]/25 bg-[#FFB800]/8"
          >
            <div className="w-2 h-2 rounded-full bg-[#FFB800] animate-pulse" />
            <span className="text-sm font-semibold text-[#FFB800] tracking-wider uppercase">
              FIFA World Cup 2026
            </span>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* ── RIGHT: Login Form ────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' as any, delay: 0.15 }}
        className="flex flex-col items-center justify-center lg:w-1/2 px-6 py-12 lg:px-16"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-md"
        >
          {/* Card */}
          <div
            className="rounded-2xl p-8 border border-white/10"
            style={{
              background: 'rgba(13, 21, 38, 0.85)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              boxShadow: '0 16px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
            }}
          >
            {/* Header */}
            <motion.div variants={itemVariants} className="mb-8">
              <h2
                className="text-4xl text-white mb-1"
                style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.06em' }}
              >
                Sign In
              </h2>
              <p className="text-sm text-[#8A9BB8]">
                Access your prediction dashboard
              </p>
            </motion.div>

            {/* Google Sign-In Button */}
            <motion.div variants={itemVariants}>
              <ShimmerButton
                onClick={handleGoogle}
                disabled={googleLoading || adminLoading}
                className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl font-semibold text-sm text-[#060B14] bg-white hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-200 shadow-lg"
              >
                {googleLoading ? (
                  <Loader2 size={20} className="animate-spin text-[#060B14]" />
                ) : (
                  <GoogleLogo size={20} />
                )}
                <span>{googleLoading ? 'Signing in…' : 'Continue with Google'}</span>
              </ShimmerButton>
            </motion.div>

            {/* Divider */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-4 my-6"
            >
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-[#4A5B78] font-medium tracking-widest uppercase">
                or
              </span>
              <div className="flex-1 h-px bg-white/10" />
            </motion.div>

            {/* Admin login form */}
            <motion.form
              variants={itemVariants}
              onSubmit={handleAdminLogin}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <Shield size={14} className="text-[#FFB800]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#FFB800]">
                  Admin Access
                </span>
              </div>

              {/* Email field */}
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A5B78] pointer-events-none"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-[#4A5B78] bg-white/5 border border-white/10 focus:border-[#FFB800]/50 focus:bg-white/8 focus:outline-none transition-all duration-200"
                />
              </div>

              {/* Password field */}
              <div className="relative">
                <Lock
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A5B78] pointer-events-none"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-11 py-3 rounded-xl text-sm text-white placeholder-[#4A5B78] bg-white/5 border border-white/10 focus:border-[#FFB800]/50 focus:bg-white/8 focus:outline-none transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#4A5B78] hover:text-[#8A9BB8] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={adminLoading || googleLoading || !email.trim() || !password}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-semibold text-sm text-[#060B14] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                style={{
                  background: 'linear-gradient(135deg, #FFD700 0%, #FFB800 50%, #FF8C00 100%)',
                  boxShadow: '0 0 20px rgba(255,184,0,0.25)',
                }}
              >
                {adminLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <Shield size={16} />
                    <span>Sign in as Admin</span>
                  </>
                )}
              </button>
            </motion.form>

            {/* Footer note */}
            <motion.div variants={itemVariants} className="mt-6 space-y-2">
              <p className="text-xs text-center text-[#4A5B78]">
                First time?{' '}
                <span className="text-[#8A9BB8]">
                  Your account is created automatically on first Google sign-in.
                </span>
              </p>
            </motion.div>
          </div>

          {/* Terms */}
          <motion.p
            variants={itemVariants}
            className="mt-5 text-center text-xs text-[#4A5B78] leading-relaxed px-4"
          >
            By signing in you agree to our Terms of Service and Privacy Policy.
            This platform uses virtual currency for prediction games only.
          </motion.p>
        </motion.div>
      </motion.div>
    </div>
  );
}
