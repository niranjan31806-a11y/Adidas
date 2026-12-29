import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, User, Eye, EyeOff, ArrowRight, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import AdidasLogo from './AdidasLogo';
import { pageTransition } from './MotionPrimitives';

export default function AdminLoginPage() {
  const { login, navigateTo, currentUser } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(email, password, 'admin');
    setSubmitting(false);
    if (!res.ok) setError(res.error);
  };

  if (currentUser?.role === 'admin') {
    return (
      <motion.section
        variants={pageTransition}
        initial="initial"
        animate="animate"
        exit="exit"
        className="mx-auto max-w-lg px-4 py-20 text-center"
      >
        <div className="border border-black bg-white p-10">
          <p className="label-micro">Administrator Session Active</p>
          <h1 className="mt-2 text-2xl font-extrabold uppercase text-black">
            {currentUser.name}
          </h1>
          <p className="mt-2 text-xs text-[#525252]">{currentUser.email}</p>
          <button
            type="button"
            onClick={() => navigateTo('admin')}
            className="btn-primary mt-6 w-full"
          >
            Open Admin Dashboard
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
            <p className="mt-10 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
              <Lock className="h-3 w-3" /> Restricted Staff Access
            </p>
            <h1 className="mt-3 text-3xl font-extrabold uppercase leading-tight tracking-[-0.02em]">
              Administrator Console Login
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#D4D4D4]">
              Authorized store personnel can manage inventory across all four departments, process orders, moderate customer reviews, and adjust customer loyalty points.
            </p>

            <ul className="mt-8 space-y-3 border-t border-[#262626] pt-6 text-xs text-[#D4D4D4]">
              {[
                'Full product CRUD & stock control',
                'Order tracking & status updates',
                'Customer review approval & moderation',
                'Customer wallet & loyalty points oversight',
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
            onClick={() => navigateTo('login-user')}
            className="mt-10 inline-flex items-center gap-2 border-t border-[#262626] pt-5 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-[#A3A3A3] transition-colors hover:text-white"
          >
            <User className="h-3.5 w-3.5" />
            <span>Shopping as a customer? Customer Login &rarr;</span>
          </button>
        </div>

        {/* Right form panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-5">
            <Shield className="h-4 w-4 text-black" />
            <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-black">
              Admin Sign In
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <div>
              <label htmlFor="admin-email" className="label-micro mb-1.5 block">
                Administrator Email *
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter administrator email"
                autoComplete="username"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="label-micro mb-1.5 block">
                Password *
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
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

            {error && (
              <div className="border border-[#991B1B] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-4">
              <span>{submitting ? 'Signing In...' : 'Sign In to Admin Dashboard'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </motion.section>
  );
}
