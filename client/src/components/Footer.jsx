import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="no-print border-t border-[#E4DFD5] dark:border-[#282B30] mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="brand-mark w-7 h-7 rounded-md flex items-center justify-center font-mono text-[11px] font-semibold">
            IF
          </div>
          <div>
            <p className="text-sm font-semibold">InterviewFlow.AI</p>
            <p className="text-xs text-[#6B6860] dark:text-[#9A968E]">Resume-grounded technical &amp; behavioral interview studio.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-xs text-[#6B6860] dark:text-[#9A968E]">
          <Link to="/setup" className="hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors">Studio</Link>
          <Link to="/history" className="hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors">Archive</Link>
          <Link to="/pricing" className="hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors">Credits</Link>
          <span className="font-mono">© 2026</span>
        </div>
      </div>
    </footer>
  );
}