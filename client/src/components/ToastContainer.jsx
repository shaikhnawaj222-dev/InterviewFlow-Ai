import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts } = useApp();
  return (
    <div className="no-print fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className={`px-4 py-2.5 rounded-md text-xs sm:text-sm font-medium shadow-lg border ${
              t.type === 'error'
                ? 'bg-[#991B1B] border-[#B91C1C] text-white'
                : t.type === 'info'
                ? 'bg-[#141413] border-[#282B30] text-[#F7F5F0]'
                : 'bg-[#1F4E3D] border-[#2D6A54] text-white'
            }`}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}