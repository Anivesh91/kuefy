import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  KuefyLogoMark,
  LiveSignalDot,
  BorderBeamContainer,
  ShimmerButton,
} from '../../components/ui/kuefy-primitives';
import {
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  ShieldBan,
  ArrowLeft,
  ArrowRight,
  X,
  Sun,
  Moon,
  Mail,
  Lock,
  User,
  Check,
  Loader2,
} from 'lucide-react';

/* Password strength helper for Sign Up */
const getPasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: '', color: 'bg-zinc-200 dark:bg-zinc-800', text: '' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) || /\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  const map = [
    { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-500' },
    { label: 'Fair', color: 'bg-[#FF5A1F]', text: 'text-[#FF5A1F]' },
    { label: 'Good', color: 'bg-amber-500', text: 'text-amber-500' },
    { label: 'Strong', color: 'bg-[#10B981]', text: 'text-emerald-500' },
  ];
  return { score, ...map[Math.max(0, score - 1)] };
};

export const LoginPage = ({ initialMode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, googleLogin } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [mode, setMode] = useState(
    initialMode || (location.pathname === '/organization/register' ? 'register' : 'login')
  );

  useEffect(() => {
    if (location.pathname === '/organization/register') setMode('register');
    else if (location.pathname === '/organization/login') setMode('login');
  }, [location.pathname]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);
  const [accountNotice, setAccountNotice] = useState(null); // { type: 'suspended' | 'deleted' }

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const reason = params.get('reason');
    if (reason === 'suspended' || reason === 'deleted') {
      setAccountNotice({ type: reason });
      setSessionExpiredNotice(false);
    } else if (params.get('expired') === 'true') {
      setSessionExpiredNotice(true);
      setAccountNotice(null);
    }
  }, [location.search]);

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem('kuefy_remembered_email');
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch {}
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && showForgotModal) setShowForgotModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showForgotModal]);

  const handleTabSwitch = (newMode) => {
    setMode(newMode);
    setError('');
    setSessionExpiredNotice(false);
    setAccountNotice(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSessionExpiredNotice(false);
    setAccountNotice(null);

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      try {
        setLoading(true);
        await register(name.trim(), email.trim(), password);
        navigate('/organization/setup');
      } catch (err) {
        setError(err.message || 'Registration failed. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      try {
        setLoading(true);
        await login(email.trim(), password);
        try {
          if (rememberMe) localStorage.setItem('kuefy_remembered_email', email.trim());
          else localStorage.removeItem('kuefy_remembered_email');
        } catch {}
        navigate('/organization/dashboard');
      } catch (err) {
        if (err.code === 'ACCOUNT_SUSPENDED') {
          setAccountNotice({ type: 'suspended' });
        } else {
          setError(err.message || 'Login failed. Please check your credentials.');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const handleGoogleSignIn = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        setError('');
        const res = await googleLogin({ accessToken: tokenResponse.access_token });
        if (res?.isNewUser) navigate('/organization/setup');
        else navigate('/organization/dashboard');
      } catch (err) {
        if (err.code === 'ACCOUNT_SUSPENDED') {
          setAccountNotice({ type: 'suspended' });
        } else {
          setError(err.message || 'Google sign-in failed. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setError('Google Sign-In was cancelled or encountered an issue.');
    },
  });

  const strength = getPasswordStrength(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const inputCls =
    'w-full pl-10 pr-4 py-2.5 bg-zinc-100/80 dark:bg-[#18181B] border border-zinc-200/90 dark:border-white/10 rounded-xl text-sm text-[#09090B] dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:bg-white dark:focus:bg-[#18181B] focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all';

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between px-5 sm:px-8 py-4 sm:py-5 bg-[#F8F9FA] dark:bg-[#09090B] overflow-hidden">
      {/* Subtle full-page dot-grid + radial ambient emerald glow (clipped so blur never adds scroll space) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-dot-grid opacity-70 [mask-image:radial-gradient(ellipse_70%_65%_at_50%_50%,#000_35%,transparent_100%)]" />
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[780px] rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.2),transparent)]"
        />
      </div>

      {/* Top Utility Strip */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/5 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/25 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          <Link to="/" className="hidden sm:inline-flex items-center gap-2 group">
            <KuefyLogoMark size="sm" className="group-hover:scale-105 transition-transform" />
            <span className="font-bold text-sm tracking-[-0.02em] text-[#09090B] dark:text-white">
              Kuefy
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-white/5 border border-zinc-200/80 dark:border-white/10 text-[10.5px] font-mono text-zinc-600 dark:text-zinc-300">
            <LiveSignalDot color="emerald" size="sm" className="scale-90" />
            <span>Secure Auth</span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 rounded-full bg-white/80 dark:bg-white/5 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Centered Border-Beam Auth Card (solid inner surface so beam stays strictly on border!) */}
      <motion.main
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[430px] mx-auto my-4 sm:my-5"
      >
        {/* Mobile Brand Header */}
        <div className="sm:hidden flex items-center justify-center gap-2 mb-4">
          <KuefyLogoMark size="md" />
          <span className="font-bold text-lg tracking-[-0.03em] text-[#09090B] dark:text-white">
            Kuefy
          </span>
        </div>

        <BorderBeamContainer
          subtle
          duration={8}
          radius="rounded-[28px]"
          className="shadow-card-hover"
          innerClassName="bg-white dark:bg-[#111114] p-6 sm:p-7"
        >
          {/* Card Header */}
          <div className="mb-5">
            <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono font-semibold uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400 mb-2">
              <LiveSignalDot color="emerald" size="sm" className="scale-75" />
              <span>{mode === 'login' ? 'Welcome back' : 'Get started free'}</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-[#09090B] dark:text-white">
                  {mode === 'login' ? 'Sign in to Kuefy' : 'Create your workspace'}
                </h1>
                <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-1">
                  {mode === 'login'
                    ? 'Access your live counters, QR standees, and dispatch desk.'
                    : 'Launch your first virtual queue in under two minutes.'}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Morphing Mode Switch Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-zinc-100 dark:bg-white/5 border border-zinc-200/70 dark:border-white/10 mb-5">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Create Account' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabSwitch(tab.id)}
                className={`relative py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  mode === tab.id
                    ? 'text-[#09090B] dark:text-white'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white'
                }`}
              >
                {mode === tab.id && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white dark:bg-[#1C1C21] shadow-sm border border-zinc-200/80 dark:border-white/10"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Google OAuth Button */}
          <button
            type="button"
            disabled={loading}
            onClick={() => handleGoogleSignIn()}
            className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-[#18181B] border border-zinc-200/90 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-[#222226] hover:border-zinc-300 dark:hover:border-white/20 text-xs sm:text-sm font-semibold text-[#09090B] dark:text-white inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50 active:scale-[0.99]"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Clean Divider */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-200/80 dark:border-white/10" />
            </div>
            <div className="relative flex justify-center text-[10px] font-mono uppercase tracking-[0.14em]">
              <span className="bg-white dark:bg-[#111114] px-3 text-zinc-400">
                or with email
              </span>
            </div>
          </div>

          {accountNotice?.type === 'suspended' && (
            <div className="p-3.5 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
              <ShieldBan className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <div>
                <div className="font-semibold">Account Suspended</div>
                <div className="opacity-90 mt-0.5">
                  Your account has been suspended by the administrator. Please contact support to restore access.
                </div>
              </div>
            </div>
          )}

          {accountNotice?.type === 'deleted' && (
            <div className="p-3.5 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <div>
                <div className="font-semibold">Account Removed</div>
                <div className="opacity-90 mt-0.5">
                  Your account has been deleted or removed by the administrator. You can create a new account if needed.
                </div>
              </div>
            </div>
          )}

          {sessionExpiredNotice && (
            <div className="p-3 mb-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Your session expired. Please sign in again.</span>
            </div>
          )}

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -6, height: 0 }}
                className="mb-4 overflow-hidden"
              >
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <AnimatePresence initial={false}>
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <label className="block text-[11.5px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Verma"
                      className={inputCls}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-[11.5px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@business.com"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11.5px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-800 dark:hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <AnimatePresence>
                {mode === 'register' && password.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 space-y-1 overflow-hidden"
                  >
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1 rounded-full transition-all duration-300 ${
                            lvl <= strength.score ? strength.color : 'bg-zinc-200 dark:bg-zinc-800'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[10.5px] font-mono">
                      <span className="text-zinc-400">Strength</span>
                      <span className={strength.text}>{strength.label}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence initial={false}>
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <label className="block text-[11.5px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`${inputCls} pr-16`}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                      {passwordsMatch && <Check className="w-4 h-4 text-emerald-500" />}
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {mode === 'login' && (
              <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer pt-0.5 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-zinc-300 dark:border-zinc-700 accent-[#10B981]"
                />
                <span>Remember my email on this device</span>
              </label>
            )}

            <ShimmerButton
              type="submit"
              disabled={loading}
              className="w-full !rounded-xl !py-3 !mt-3"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'login' ? 'Sign In to Dashboard' : 'Create Free Workspace'}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </ShimmerButton>
          </form>

          <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => handleTabSwitch(mode === 'login' ? 'register' : 'login')}
              className="font-semibold text-[#09090B] dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
            >
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </BorderBeamContainer>
      </motion.main>

      {/* Bottom Security & Copyright Bar */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto pt-2 flex items-center justify-between text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          Encrypted session
        </span>
        <span>© {new Date().getFullYear()} Kuefy</span>
      </footer>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowForgotModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 max-w-sm w-full rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-base text-[#09090B] dark:text-white">Reset Password</h3>
                <button
                  onClick={() => setShowForgotModal(false)}
                  aria-label="Close modal"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-5">
                If you registered with Google, click{' '}
                <strong className="text-[#09090B] dark:text-white">Continue with Google</strong> to
                sign back in immediately. For email accounts (including sole workspace owners),
                self-serve password reset is not available yet — please email{' '}
                <a
                  href="mailto:support@kuefy.com?subject=Kuefy%20Account%20Recovery"
                  className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  support@kuefy.com
                </a>{' '}
                from your registered address for account recovery.
              </p>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full py-2.5 rounded-xl bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
