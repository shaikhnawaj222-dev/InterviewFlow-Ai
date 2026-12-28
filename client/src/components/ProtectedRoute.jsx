import React from 'react';
import { Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, authLoading, openAuthModal } = useApp();

  if (authLoading) {
    return (
      <div className="px-4 py-20 max-w-md mx-auto text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-[#6B6860] dark:text-[#9A968E]">
          Verifying session...
        </p>
      </div>
    );
  }

  const hasToken = Boolean(localStorage.getItem('auraprep_token'));
  if (!user?.loggedIn || !hasToken) {
    return (
      <div className="px-4 py-16 max-w-lg mx-auto">
        <div className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-8 text-center">
          <div className="w-11 h-11 rounded-md bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] flex items-center justify-center mx-auto mb-4 text-[#C84B31]">
            <Lock className="w-5 h-5" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#C84B31] dark:text-[#E06D53] mb-1">
            Authentication Required
          </p>
          <h2 className="font-serif-display text-3xl mb-2">Sign in to access the studio</h2>
          <p className="text-sm text-[#6B6860] dark:text-[#9A968E] mb-6">
            Your interview sessions, resume analysis, and scorecards are private to your account.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="px-5 py-2.5 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] text-sm font-semibold hover:bg-[#C84B31] dark:hover:bg-[#E06D53] dark:hover:text-white transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="px-5 py-2.5 rounded-md border border-[#E4DFD5] dark:border-[#282B30] text-sm font-semibold hover:border-[#141413] dark:hover:border-[#F2EFE9] transition-colors"
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (allowedRoles?.length && !allowedRoles.includes(user.role || 'user')) {
    return (
      <div className="px-4 py-16 max-w-lg mx-auto text-center">
        <div className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-8">
          <p className="font-mono text-xs text-[#991B1B] uppercase mb-2">403 Forbidden</p>
          <h2 className="font-serif-display text-3xl mb-2">Access Denied</h2>
          <p className="text-sm text-[#6B6860] dark:text-[#9A968E]">You do not have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return children;
}