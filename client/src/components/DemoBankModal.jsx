import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function DemoBankModal() {
  const { bankOpen, setBankOpen, selectedPlan, setSelectedPlan, setCredits, showToast } = useApp();
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();

  if (!bankOpen || !selectedPlan) return null;

  const complete = (ok) => {
    const plan = selectedPlan;
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setBankOpen(false);
      setSelectedPlan(null);
      if (ok) {
        setCredits((c) => c + plan.credits);
        showToast(`Payment successful! +${plan.credits} credits added.`);
        navigate('/');
      } else {
        showToast('Payment failed (demo).', 'error');
      }
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] shadow-2xl max-w-md w-full p-8 text-center">
        <div className="font-mono text-2xl font-bold text-[#C84B31] mb-2">RZP</div>
        <h3 className="text-base font-semibold">Razorpay Demo Bank Authorization</h3>
        <p className="text-xs text-[#6B6860] dark:text-[#9A968E] mt-1 mb-6">Simulate a test payment outcome.</p>
        {processing ? (
          <p className="font-mono text-xs text-[#1F4E3D] dark:text-emerald-400">Confirming transaction...</p>
        ) : (
          <div className="flex justify-center gap-3">
            <button onClick={() => complete(true)} className="px-5 py-2 rounded-md bg-[#1F4E3D] text-white text-sm font-semibold">Approve</button>
            <button onClick={() => complete(false)} className="px-5 py-2 rounded-md bg-[#991B1B] text-white text-sm font-semibold">Decline</button>
          </div>
        )}
      </div>
    </div>
  );
}