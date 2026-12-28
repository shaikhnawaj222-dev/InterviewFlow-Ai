import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

const UPI_RE = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

export default function RazorpayModal() {
  const { selectedPlan, setSelectedPlan, setBankOpen } = useApp();
  const [method, setMethod] = useState('UPI');
  const [upi, setUpi] = useState('success@razorpay');
  const [card, setCard] = useState('4100 2800 9000 1002');
  const [error, setError] = useState('');

  const onContinue = (e) => {
    e.preventDefault();
    setError('');
    if (method === 'UPI' && !UPI_RE.test(upi.trim())) {
      return setError('Enter a valid UPI ID (e.g. name@razorpay).');
    }
    const digits = card.replace(/\D/g, '');
    if (method === 'Cards' && (digits.length < 13 || digits.length > 19)) {
      return setError('Enter a valid 13–19 digit card number.');
    }
    setBankOpen(true);
  };

  return (
    <AnimatePresence>
      {selectedPlan && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col sm:flex-row relative"
          >
            <button onClick={() => setSelectedPlan(null)} aria-label="Close checkout" className="absolute right-3 top-3 p-1.5 rounded-md bg-[#F7F5F0] dark:bg-[#22252A]">
              <X className="w-4 h-4" />
            </button>
            <div className="sm:w-[40%] bg-[#141413] text-[#F7F5F0] p-6 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[#9A968E] mb-4">Checkout</p>
                <p className="font-semibold text-lg mb-5">InterviewFlow.AI</p>
                <div className="border border-[#282B30] rounded-lg p-4 bg-[#1C1E22]">
                  <p className="text-xs text-[#9A968E]">{selectedPlan.name}</p>
                  <p className="font-mono text-2xl font-semibold mt-1">₹{selectedPlan.price}</p>
                  <p className="font-mono text-xs text-[#E06D53] mt-1">{selectedPlan.credits} Credits</p>
                </div>
              </div>
              <p className="text-[11px] text-[#9A968E] flex items-center gap-1.5 mt-6"><ShieldCheck className="w-3.5 h-3.5" /> Razorpay Test Mode</p>
            </div>
            <form onSubmit={onContinue} noValidate className="sm:w-[60%] p-6">
              <h3 className="text-sm font-semibold mb-4">Payment Method</h3>
              <div className="grid grid-cols-3 gap-2 text-xs mb-4">
                {['UPI', 'Cards', 'Netbanking'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setMethod(m); setError(''); }}
                    className={`py-2 rounded-md border font-medium transition-colors ${
                      method === m
                        ? 'border-[#C84B31] bg-[#C84B31]/10 text-[#C84B31] dark:text-[#E06D53]'
                        : 'border-[#E4DFD5] dark:border-[#282B30]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {method === 'UPI' && (
                <div className="mb-4">
                  <input
                    value={upi}
                    onChange={(e) => { setUpi(e.target.value); setError(''); }}
                    placeholder="success@razorpay"
                    className={`w-full px-3 py-2.5 rounded-md border bg-[#F7F5F0] dark:bg-[#0F1012] font-mono text-xs focus:outline-none ${
                      error ? 'border-[#991B1B] dark:border-rose-500' : 'border-[#E4DFD5] dark:border-[#282B30] focus:border-[#C84B31]'
                    }`}
                  />
                  {error && <p className="text-[11px] text-[#991B1B] dark:text-rose-400 mt-1">{error}</p>}
                </div>
              )}
              {method === 'Cards' && (
                <div className="mb-4">
                  <input
                    value={card}
                    onChange={(e) => { setCard(e.target.value); setError(''); }}
                    placeholder="4100 2800 9000 1002"
                    className={`w-full px-3 py-2.5 rounded-md border bg-[#F7F5F0] dark:bg-[#0F1012] font-mono text-xs focus:outline-none ${
                      error ? 'border-[#991B1B] dark:border-rose-500' : 'border-[#E4DFD5] dark:border-[#282B30] focus:border-[#C84B31]'
                    }`}
                  />
                  {error && <p className="text-[11px] text-[#991B1B] dark:text-rose-400 mt-1">{error}</p>}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] text-sm font-semibold hover:bg-[#C84B31] dark:hover:bg-[#E06D53] dark:hover:text-white transition-colors"
              >
                Continue
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}