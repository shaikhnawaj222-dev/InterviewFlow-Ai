import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun, History, CreditCard, LogIn, LogOut, Home, Mic, ArrowUpRight, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { to: '/', label: 'Overview' },
  { to: '/setup', label: 'Studio' },
  { to: '/history', label: 'Archive' },
  { to: '/pricing', label: 'Credits' }
];

export default function Navbar() {
  const { dark, toggleTheme, credits, user, openAuthModal, signOut } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menuOpen]);

  return (
    <header className="no-print sticky top-0 z-40 bg-[#F7F5F0]/85 dark:bg-[#0F1012]/85 backdrop-blur-md border-b border-[#E4DFD5] dark:border-[#282B30]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <motion.div
            whileHover={{ rotate: -4, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="brand-mark w-8 h-8 rounded-md flex items-center justify-center font-mono text-xs font-semibold tracking-tighter"
          >
            IF
          </motion.div>
          <div className="flex items-baseline gap-1">
            <span className="font-semibold text-base tracking-tight text-[#141413] dark:text-[#F2EFE9]">InterviewFlow</span>
            <span className="font-mono text-[11px] text-[#C84B31] font-medium">.AI</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1 text-sm font-medium transition-colors ${
                  active
                    ? 'text-[#141413] dark:text-[#F2EFE9]'
                    : 'text-[#6B6860] dark:text-[#9A968E] hover:text-[#141413] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#C84B31]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div ref={menuRef} className="flex items-center gap-2.5 relative">
          <Link
            to="/pricing"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#17191C] border border-[#E4DFD5] dark:border-[#282B30] font-mono text-xs font-medium text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B31] transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C84B31] animate-pulse" />
            <span>{credits}</span>
            <span className="text-[#6B6860] dark:text-[#9A968E] text-[10px]">CR</span>
          </Link>

          <motion.button
            whileTap={{ scale: 0.9, rotate: 15 }}
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-8 h-8 rounded-md bg-white dark:bg-[#17191C] border border-[#E4DFD5] dark:border-[#282B30] flex items-center justify-center text-[#6B6860] dark:text-[#9A968E] hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </motion.button>

          {user.loggedIn ? (
            <>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="hidden sm:block">
                <Link
                  to="/setup"
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] text-xs font-semibold hover:bg-[#C84B31] dark:hover:bg-[#E06D53] dark:hover:text-white transition-colors"
                >
                  New Session <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Open account menu"
                className="w-8 h-8 rounded-md border border-[#E4DFD5] dark:border-[#282B30] bg-white dark:bg-[#17191C] text-[#141413] dark:text-[#F2EFE9] flex items-center justify-center text-xs font-semibold hover:border-[#141413] dark:hover:border-[#F2EFE9] transition-colors"
              >
                {user.name.charAt(0).toUpperCase()}
              </motion.button>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="px-3 py-1.5 rounded-md border border-[#E4DFD5] dark:border-[#282B30] bg-white dark:bg-[#17191C] text-xs font-semibold hover:border-[#141413] dark:hover:border-[#F2EFE9] transition-colors"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="hidden sm:inline-flex px-3 py-1.5 rounded-md bg-[#C84B31] text-white text-xs font-semibold hover:bg-[#A93B24] transition-colors"
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Open navigation menu"
                className="md:hidden w-8 h-8 rounded-md border border-[#E4DFD5] dark:border-[#282B30] bg-white dark:bg-[#17191C] text-[#141413] dark:text-[#F2EFE9] flex items-center justify-center"
              >
                {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          )}

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-0 top-11 w-60 bg-white dark:bg-[#17191C] rounded-lg border border-[#E4DFD5] dark:border-[#282B30] shadow-xl py-1.5 z-50 origin-top-right"
              >
                <div className="px-4 py-2.5 border-b border-[#E4DFD5] dark:border-[#282B30]">
                  <p className="text-sm font-semibold truncate">{user.name}</p>
                  <p className="text-xs text-[#6B6860] dark:text-[#9A968E] truncate">{user.email}</p>
                </div>
                <Link to="/" onClick={() => setMenuOpen(false)} className="md:hidden px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-[#F7F5F0] dark:hover:bg-[#22252A]">
                  <Home className="w-4 h-4 text-[#6B6860]" /> Overview
                </Link>
                <Link to="/setup" onClick={() => setMenuOpen(false)} className="md:hidden px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-[#F7F5F0] dark:hover:bg-[#22252A]">
                  <Mic className="w-4 h-4 text-[#6B6860]" /> Interview Studio
                </Link>
                <Link to="/history" onClick={() => setMenuOpen(false)} className="px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-[#F7F5F0] dark:hover:bg-[#22252A]">
                  <History className="w-4 h-4 text-[#6B6860]" /> Session Archive
                </Link>
                <Link to="/pricing" onClick={() => setMenuOpen(false)} className="px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-[#F7F5F0] dark:hover:bg-[#22252A]">
                  <CreditCard className="w-4 h-4 text-[#6B6860]" /> Buy Credits
                </Link>
                <div className="my-1 border-t border-[#E4DFD5] dark:border-[#282B30]" />
                <button
                  onClick={() => { setMenuOpen(false); user.loggedIn ? signOut() : openAuthModal('signin'); }}
                  className="w-full text-left px-4 py-2 text-sm text-[#C84B31] dark:text-[#E06D53] font-medium flex items-center gap-2.5 hover:bg-[#F7F5F0] dark:hover:bg-[#22252A]"
                >
                  {user.loggedIn ? <LogOut className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                  {user.loggedIn ? 'Sign out' : 'Sign in'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}