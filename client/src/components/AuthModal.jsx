import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, authMode, setAuthMode, signIn, signUp } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFieldErrors({});
    setServerError('');
  }, [authMode, authModalOpen]);

  const validate = () => {
    const errs = {};
    if (authMode === 'signup') {
      const cleanName = name.trim();
      if (!cleanName) errs.name = 'Full name is required.';
      else if (cleanName.length < 2) errs.name = 'Name must be at least 2 characters.';
      else if (cleanName.length > 60) errs.name = 'Name must be under 60 characters.';
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) errs.email = 'Email address is required.';
    else if (!EMAIL_RE.test(cleanEmail)) errs.email = 'Enter a valid email address.';

    if (!password) errs.password = 'Password is required.';
    else if (password.length < 6) errs.password = 'Password must be at least 6 characters.';
    else if (authMode === 'signup' && (!/[a-zA-Z]/.test(password) || !/\d/.test(password))) {
      errs.password = 'Include at least 1 letter and 1 number.';
    }

    if (authMode === 'signup') {
      if (!confirmPassword) errs.confirmPassword = 'Please confirm your password.';
      else if (confirmPassword !== password) errs.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const clearField = (key) => {
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const res = authMode === 'signup'
        ? await signUp({ name, email, password })
        : await signIn({ email, password });
      if (!res?.ok) {
        setServerError(res?.message || 'Authentication failed.');
      } else {
        setName('');
        setPassword('');
        setConfirmPassword('');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (key) =>
    `w-full px-3.5 py-2.5 rounded-md border bg-[#F7F5F0] dark:bg-[#0F1012] text-sm focus:outline-none transition-colors ${
      fieldErrors[key]
        ? 'border-[#991B1B] dark:border-rose-500 focus:border-[#991B1B]'
        : 'border-[#E4DFD5] dark:border-[#282B30] focus:border-[#C84B31]'
    }`;

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] shadow-2xl max-w-md w-full p-7 relative"
          >
            <button onClick={() => setAuthModalOpen(false)} aria-label="Close modal" className="absolute right-4 top-4 p-1.5 rounded-md hover:bg-[#F7F5F0] dark:hover:bg-[#22252A]">
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="brand-mark w-8 h-8 rounded-md flex items-center justify-center font-mono text-xs font-semibold">
                IF
              </div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#6B6860] dark:text-[#9A968E]">
                {authMode === 'signup' ? 'Create Account' : 'Welcome Back'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-md bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] mb-5">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`py-1.5 rounded-sm text-xs font-semibold transition-colors ${
                  authMode === 'signin'
                    ? 'bg-white dark:bg-[#17191C] text-[#141413] dark:text-[#F2EFE9] shadow-xs'
                    : 'text-[#6B6860] dark:text-[#9A968E]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`py-1.5 rounded-sm text-xs font-semibold transition-colors ${
                  authMode === 'signup'
                    ? 'bg-white dark:bg-[#17191C] text-[#141413] dark:text-[#F2EFE9] shadow-xs'
                    : 'text-[#6B6860] dark:text-[#9A968E]'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => { setName(e.target.value); clearField('name'); }}
                    placeholder="Alex Sharma"
                    className={inputClass('name')}
                  />
                  {fieldErrors.name && <p className="text-[11px] text-[#991B1B] dark:text-rose-400 mt-1">{fieldErrors.name}</p>}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1">Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); clearField('email'); }}
                  placeholder="you@example.com"
                  className={inputClass('email')}
                />
                {fieldErrors.email && <p className="text-[11px] text-[#991B1B] dark:text-rose-400 mt-1">{fieldErrors.email}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1">Password *</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); clearField('password'); }}
                    placeholder={authMode === 'signup' ? 'Min. 6 chars (letters & numbers)' : 'Enter your password'}
                    className={`${inputClass('password')} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6860] hover:text-[#141413] dark:hover:text-[#F2EFE9]"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && <p className="text-[11px] text-[#991B1B] dark:text-rose-400 mt-1">{fieldErrors.password}</p>}
              </div>

              {authMode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1">Confirm Password *</label>
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); clearField('confirmPassword'); }}
                    placeholder="Re-enter password"
                    className={inputClass('confirmPassword')}
                  />
                  {fieldErrors.confirmPassword && <p className="text-[11px] text-[#991B1B] dark:text-rose-400 mt-1">{fieldErrors.confirmPassword}</p>}
                </div>
              )}

              {serverError && (
                <p className="text-xs text-[#991B1B] dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-md px-3 py-2">
                  {serverError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] text-sm font-semibold hover:bg-[#C84B31] dark:hover:bg-[#E06D53] dark:hover:text-white disabled:opacity-60 transition-colors"
              >
                {loading ? 'Please wait...' : authMode === 'signup' ? 'Create Account' : 'Sign In'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}