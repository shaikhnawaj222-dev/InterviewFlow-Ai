import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AppContext = createContext(null);

export function normalizeInterview(item) {
  if (!item) return null;
  return {
    ...item,
    id: item.id || item._id || `int-${Date.now()}`,
    summary: item.summary || (item.resumeMeta?.filename ? `Resume-based ${item.mode}` : `Role-based ${item.mode}`),
    date: item.date || (item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB')),
    overall: Number(item.overall || 0),
    confidence: Number(item.confidence || 0),
    communication: Number(item.communication || 0),
    correctness: Number(item.correctness || 0),
    questions: Array.isArray(item.questions) ? item.questions : []
  };
}

const GUEST_USER = { name: 'Guest Candidate', email: '', role: 'user', loggedIn: false };

export function AppProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem('auraprep_theme') === 'dark');
  const [user, setUser] = useState(GUEST_USER);
  const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem('auraprep_token')));
  const [credits, setCredits] = useState(0);
  const [history, setHistory] = useState([]);
  const [liveSession, setLiveSession] = useState(null);
  const [activeReport, setActiveReport] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signin');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [bankOpen, setBankOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('auraprep_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(GUEST_USER);
      setCredits(0);
      setHistory([]);
      setActiveReport(null);
      setLiveSession(null);
    };
    window.addEventListener('auraprep:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auraprep:unauthorized', onUnauthorized);
  }, []);

  const syncUserHistory = async () => {
    try {
      const histRes = await api.get('/interviews/history');
      if (Array.isArray(histRes.data?.interviews)) {
        const normalized = histRes.data.interviews.map(normalizeInterview);
        setHistory(normalized);
        setActiveReport(normalized[0] || null);
      }
    } catch {
      setHistory([]);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('auraprep_token');
    if (!token) {
      setAuthLoading(false);
      // Silently wake Render backend in the background so Sign In / Sign Up responds fast
      api.get('/health').catch(() => {});
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const meRes = await api.get('/auth/me');
        if (cancelled || !meRes.data?.user) return;
        setUser({ ...meRes.data.user, loggedIn: true });
        setCredits(typeof meRes.data.user.credits === 'number' ? meRes.data.user.credits : 0);
        await syncUserHistory();
      } catch {
        localStorage.removeItem('auraprep_token');
        if (!cancelled) {
          setUser(GUEST_USER);
          setCredits(0);
          setHistory([]);
          setActiveReport(null);
        }
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  };

  const openAuthModal = (mode = 'signin') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const signUp = async ({ name, email, password }) => {
    try {
      const res = await api.post('/auth/register', { name, email, password });
      if (res.data?.token && res.data?.user) {
        localStorage.setItem('auraprep_token', res.data.token);
        setUser({ ...res.data.user, loggedIn: true });
        setCredits(res.data.user.credits ?? 1000);
        setHistory([]);
        setActiveReport(null);
        setAuthModalOpen(false);
        showToast('Account created and signed in!');
        return { ok: true };
      }
      return { ok: false, message: 'Registration failed.' };
    } catch (err) {
      return {
        ok: false,
        message: err.response?.data?.message || 'Unable to connect to authentication server.'
      };
    }
  };

  const signIn = async ({ email, password }) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.token && res.data?.user) {
        localStorage.setItem('auraprep_token', res.data.token);
        setUser({ ...res.data.user, loggedIn: true });
        setCredits(res.data.user.credits ?? 0);
        await syncUserHistory();
        setAuthModalOpen(false);
        showToast('Signed in successfully!');
        return { ok: true };
      }
      return { ok: false, message: 'Sign-in failed.' };
    } catch (err) {
      return {
        ok: false,
        message: err.response?.data?.message || 'Unable to connect to authentication server.'
      };
    }
  };

  const signOut = () => {
    localStorage.removeItem('auraprep_token');
    localStorage.removeItem('auraprep_user');
    localStorage.removeItem('auraprep_history');
    localStorage.removeItem('auraprep_credits');
    setUser(GUEST_USER);
    setCredits(0);
    setHistory([]);
    setActiveReport(null);
    setLiveSession(null);
    showToast('Signed out', 'info');
  };

  return (
    <AppContext.Provider value={{
      dark, toggleTheme: () => setDark((d) => !d),
      user, authLoading, credits, setCredits,
      history, setHistory,
      liveSession, setLiveSession,
      activeReport, setActiveReport,
      toasts, showToast,
      authModalOpen, setAuthModalOpen, authMode, setAuthMode, openAuthModal,
      signIn, signUp, signOut,
      selectedPlan, setSelectedPlan,
      bankOpen, setBankOpen
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);