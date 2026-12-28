import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import { buildIdealAnswer } from '../utils/questionEngine';

export default function BreakdownCard({ item, index, mode }) {
  const [showIdeal, setShowIdeal] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="studio-card rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-5 bg-white dark:bg-[#17191C]"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1">Question 0{index + 1}</p>
          <h4 className="text-sm sm:text-base font-semibold leading-snug">{item.question}</h4>
        </div>
        <span className="px-2.5 py-1 rounded-md bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] font-mono text-xs font-semibold text-[#1F4E3D] dark:text-emerald-400 shrink-0">
          {Number(item.score || 0).toFixed(1)} / 10
        </span>
      </div>
      {item.answer && (
        <p className="text-xs sm:text-sm text-[#6B6860] dark:text-[#9A968E] mt-2 mb-3 leading-relaxed">
          <strong className="text-[#141413] dark:text-[#F2EFE9]">Your Response:</strong> {item.answer}
        </p>
      )}
      <div className="rounded-lg bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] px-3.5 py-2.5 text-xs">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#C84B31] dark:text-[#E06D53] block mb-1">Evaluation</span>
        {item.feedback}
      </div>
      <div className="mt-3 no-print">
        <button
          type="button"
          onClick={() => setShowIdeal((s) => !s)}
          className="text-xs font-medium text-[#6B6860] dark:text-[#9A968E] hover:text-[#141413] dark:hover:text-[#F2EFE9] flex items-center gap-1.5 transition-colors"
        >
          <Lightbulb className="w-3.5 h-3.5 text-[#C84B31]" />
          {showIdeal ? 'Hide Ideal Structure' : 'View Ideal Structure'}
        </button>
        <AnimatePresence>
          {showIdeal && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden"
            >
              <div className="mt-2 rounded-lg bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] p-3 text-xs leading-relaxed">
                {item.idealAnswer || buildIdealAnswer(item.question, mode)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}