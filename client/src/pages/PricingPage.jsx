import PageTransition from '../components/PageTransition';
import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PLANS = [
  { key: 'free', name: 'Starter Free', price: 0, credits: 1000, desc: 'Included when you create an account.' },
  { key: 'starter', name: 'Practice Pack', price: 100, credits: 150, desc: '15 minutes of resume-based mock interviews.', popular: true },
  { key: 'pro', name: 'Studio Pro', price: 500, credits: 650, desc: '65 minutes of practice with analytics & PDF reports.' }
];

export default function PricingPage() {
  const { user, setSelectedPlan, openAuthModal, showToast } = useApp();

  const handleSelectPlan = (plan) => {
    if (!user?.loggedIn || !localStorage.getItem('auraprep_token')) {
      showToast('Please sign in before purchasing credits.', 'error');
      return openAuthModal('signin');
    }
    setSelectedPlan(plan);
  };

  return (
    <PageTransition className="px-4 sm:px-6 py-12 max-w-5xl mx-auto">
      <div className="pb-8 mb-10 border-b border-[#E4DFD5] dark:border-[#282B30]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C84B31] dark:text-[#E06D53] mb-2">Credits</p>
        <h1 className="font-serif-display text-4xl sm:text-5xl">Simple, pay-as-you-practice packs</h1>
        <p className="text-sm text-[#6B6860] dark:text-[#9A968E] mt-2">Sessions cost 10 credits per minute (30–150 credits depending on duration).</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {PLANS.map((p, i) => (
          <motion.div
            key={p.key}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className={`studio-card rounded-xl p-7 flex flex-col justify-between ${
              p.popular
                ? 'bg-[#141413] dark:bg-[#1B1D21] text-[#F7F5F0] border-2 border-[#C84B31]'
                : 'bg-white dark:bg-[#17191C] border border-[#E4DFD5] dark:border-[#282B30]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-base">{p.name}</h3>
                {p.popular && (
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-sm bg-[#C84B31] text-white">
                    Popular
                  </span>
                )}
              </div>
              <p className="font-serif-display text-5xl mt-4">₹{p.price}</p>
              <p className={`font-mono text-xs font-semibold mt-1 ${p.popular ? 'text-[#E06D53]' : 'text-[#C84B31] dark:text-[#E06D53]'}`}>
                {p.credits} CREDITS
              </p>
              <p className={`text-xs mt-2 ${p.popular ? 'text-[#9A968E]' : 'text-[#6B6860] dark:text-[#9A968E]'}`}>{p.desc}</p>
              <ul className={`mt-6 pt-5 border-t space-y-2.5 text-xs ${p.popular ? 'border-[#282B30]' : 'border-[#E4DFD5] dark:border-[#282B30]'}`}>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /> Resume-based Questions</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /> Voice &amp; Filler-Word Tracking</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /> Printable PDF Scorecard</li>
              </ul>
            </div>
            <motion.button
              whileTap={p.price === 0 ? undefined : { scale: 0.97 }}
              disabled={p.price === 0}
              onClick={() => handleSelectPlan(p)}
              className={`mt-8 w-full py-2.5 rounded-md text-sm font-semibold transition-colors ${
                p.price === 0
                  ? 'bg-[#F7F5F0] dark:bg-[#0F1012] text-[#6B6860] border border-[#E4DFD5] dark:border-[#282B30] cursor-not-allowed'
                  : p.popular
                  ? 'bg-[#C84B31] hover:bg-[#B03E26] text-white'
                  : 'bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] hover:bg-[#C84B31] dark:hover:bg-[#E06D53] dark:hover:text-white'
              }`}
            >
              {p.price === 0 ? 'Default Balance' : 'Purchase Pack'}
            </motion.button>
          </motion.div>
        ))}
      </div>
    </PageTransition>
  );
}