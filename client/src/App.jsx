import React, { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollProgress from './components/ScrollProgress';
import ToastContainer from './components/ToastContainer';
import AuthModal from './components/AuthModal';
import ProtectedRoute from './components/ProtectedRoute';
import RazorpayModal from './components/RazorpayModal';
import DemoBankModal from './components/DemoBankModal';
import HomePage from './pages/HomePage';

const SetupPage = lazy(() => import('./pages/SetupPage'));
const LiveInterviewPage = lazy(() => import('./pages/LiveInterviewPage'));
const ReportPage = lazy(() => import('./pages/ReportPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));

function RouteLoader() {
  return (
    <div className="px-4 py-20 text-center font-mono text-xs uppercase tracking-widest text-[#6B6860] dark:text-[#9A968E]">
      Loading...
    </div>
  );
}

export default function App() {
  const location = useLocation();
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <ScrollProgress />
        <ToastContainer />
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={<RouteLoader />}>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<HomePage />} />
                <Route path="/setup" element={<ProtectedRoute><SetupPage /></ProtectedRoute>} />
                <Route path="/interview" element={<ProtectedRoute><LiveInterviewPage /></ProtectedRoute>} />
                <Route path="/report" element={<ProtectedRoute><ReportPage /></ProtectedRoute>} />
                <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </main>
        <Footer />
        <AuthModal />
        <RazorpayModal />
        <DemoBankModal />
      </div>
    </MotionConfig>
  );
}