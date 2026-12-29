import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Shield, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import AdidasLogo from './AdidasLogo';
import { pageTransition } from './MotionPrimitives';

export default function CustomerLoginPage() {
  const { login, register, resendVerificationEmail, requestPasswordReset, navigateTo, currentUser } = useStore();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [resetSent, setResetSent] = useState(false);
  const [verifyPendingEmail, setVerifyPendingEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResetSent(false);
    setSubmitting(true);
    if (mode === 'forgot') {
      const res = await requestPasswordReset(email);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setResetSent(true);
      return;
    }
    if (mode === 'register') {
      const res = await register(name, email, password, { phone });
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      if (res.needsConfirmation) {
        setVerifyPendingEmail(res.email || email.trim().toLowerCase());
      }
      return;
    }
    const res = await login(email, password, 'user');
    setSubmitting(false);
    if (!res.ok) setError(res.error);
  };

  if (currentUser?.role === 'user') {
    return (
      <motion.section
        variants={pageTransition}
        initial="initial"
        animate="animate"
        exit="exit"
        className="mx-auto max-w-lg px-4 py-20 text-center"
      >
        <div className="border border-black bg-white p-10">
          <p className="label-micro">Active Session</p>
          <h1 className="mt-2 text-2xl font-extrabold uppercase text-black">
            Welcome back, {currentUser.name}
          </h1>
          <p className="mt-2 text-xs text-[#525252]">{currentUser.email}</p>
          <button
            type="button"
            onClick={() => navigateTo('account')}
            className="btn-primary mt-6 w-full"
          >
            Open Customer Dashboard
          </button>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className="mx-auto max-w-[1140px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16"
    >
      <div className="grid grid-cols-1 border border-black bg-white lg:grid-cols-12">
        {/* Left solid matte black panel */}
        <div className="flex flex-col justify-between bg-black p-8 text-white sm:p-10 lg:col-span-5 lg:p-12">
          <div>
            <div className="flex items-center gap-2.5">
              <AdidasLogo inverted className="h-6 w-auto" />
              <span className="text-sm font-extrabold uppercase tracking-[0.22em]">ATHLEX</span>
            </div>
            <p className="mt-10 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
              ATHLEX Club Member Portal
            </p>
            <h1 className="mt-3 text-3xl font-extrabold uppercase leading-tight tracking-[-0.02em]">
              {mode === 'register'
                ? 'Customer Sign Up'
                : mode === 'forgot'
                ? 'Reset Password'
                : 'Customer Sign In'}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#D4D4D4]">
              Manage your personal profile, track orders, spend seamlessly with your ATHLEX Wallet, and earn 50 loyalty points on every purchase above ₹1,000.
            </p>

            <ul className="mt-8 space-y-3 border-t border-[#262626] pt-6 text-xs text-[#D4D4D4]">
              {[
                'Editable profile & default shipping address',
                'Earn +50 points on orders above ₹1,000',
                'Redeem points (1 pt = ₹1) on your next order',
                'Instant checkout using ATHLEX Wallet balance',
                'New members receive ₹5,000 starter wallet balance',
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 shrink-0 bg-white" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('login-admin')}
            className="mt-10 inline-flex items-center gap-2 border-t border-[#262626] pt-5 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-[#A3A3A3] transition-colors hover:text-white"
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Staff or Manager? Go to Admin Login &rarr;</span>
          </button>
        </div>

        {/* Right form panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-5">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-black" />
              <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                {mode === 'register'
                  ? 'Customer Sign Up'
                  : mode === 'forgot'
                  ? 'Forgot Password'
                  : 'Customer Login'}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setResetSent(false);
                }}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] border ${
                  mode === 'login'
                    ? 'border-black bg-black text-white'
                    : 'border-[#D4D4D4] text-[#525252] hover:border-black'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setResetSent(false);
                }}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] border ${
                  mode === 'register'
                    ? 'border-black bg-black text-white'
                    : 'border-[#D4D4D4] text-[#525252] hover:border-black'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            {mode === 'register' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cust-name" className="label-micro mb-1.5 block">
                    Full Name *
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="cust-phone" className="label-micro mb-1.5 block">
                    Phone Number
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="input-field"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="cust-email" className="label-micro mb-1.5 block">
                Email Address *
              </label>
              <input
                id="cust-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="input-field"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="cust-password" className="label-micro">
                    Password *
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setResetSent(false);
                      }}
                      className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#525252] underline underline-offset-4 transition-colors hover:text-black"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="cust-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    className="input-field pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-0 top-0 flex h-full w-11 items-center justify-center text-[#525252] hover:text-black"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'forgot' && (
              <p className="text-xs leading-relaxed text-[#525252]">
                Enter the email address linked to your account. We will send you a password reset link via Supabase Auth.
              </p>
            )}

            {resetSent && mode === 'forgot' && (
              <div className="border border-[#166534] bg-[#ECFDF5] px-4 py-3 text-xs font-semibold text-[#166534]">
                Password reset link sent to <strong>{email}</strong>. Please check your inbox.
              </div>
            )}

            {verifyPendingEmail && mode === 'register' && (
              <div className="border border-[#166534] bg-[#ECFDF5] p-4 text-xs text-[#166534] space-y-2.5">
                <p className="font-bold uppercase tracking-[0.08em]">
                  Verify Your Email Address
                </p>
                <p className="leading-relaxed">
                  We sent a verification link to <strong>{verifyPendingEmail}</strong>. Please open your inbox (and check Spam/Junk) and click the link to activate your account.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={resending}
                    onClick={async () => {
                      setResending(true);
                      setError('');
                      const r = await resendVerificationEmail(verifyPendingEmail);
                      setResending(false);
                      if (!r.ok) setError(r.error);
                    }}
                    className="border border-[#166534] bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#166534] hover:bg-[#166534] hover:text-white"
                  >
                    {resending ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyPendingEmail('');
                      setMode('login');
                    }}
                    className="border border-black bg-black px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white"
                  >
                    Go to Sign In
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="border border-[#991B1B] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-4">
              <span>
                {submitting
                  ? 'Please wait...'
                  : mode === 'forgot'
                  ? 'Send Reset Link'
                  : mode === 'register'
                  ? 'Sign Up & Get ₹5,000 Wallet'
                  : 'Sign In as Customer'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {mode === 'forgot' && (
              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setResetSent(false);
                  }}
                  className="text-xs font-bold uppercase tracking-[0.08em] text-black underline underline-offset-4 hover:opacity-75"
                >
                  &larr; Back to Sign In
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </motion.section>
  );
}
