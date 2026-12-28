import React from 'react';
import { Pause, Play } from 'lucide-react';

export default function TimerRing({ timeLeft, totalSeconds = 300, paused, onTogglePause, disabled }) {
  const circumference = 263.89;
  const safeTotal = Math.max(1, totalSeconds);
  const ratio = Math.max(0, Math.min(1, timeLeft / safeTotal));
  const offset = circumference * (1 - ratio);
  const stroke = ratio <= 0.15 ? '#991B1B' : ratio <= 0.35 ? '#C84B31' : '#1F4E3D';

  const mins = Math.floor(Math.max(0, timeLeft) / 60);
  const secs = Math.max(0, timeLeft) % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" stroke="currentColor" className="text-[#E4DFD5] dark:text-[#282B30]" strokeWidth="5" fill="none" />
          <circle
            cx="50" cy="50" r="42" stroke={stroke} strokeWidth="5" fill="none"
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 0.3s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-mono font-semibold text-base">{formatted}</div>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onTogglePause}
        className="px-3 py-1 rounded-md bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] text-[11px] font-medium flex items-center gap-1.5 hover:border-[#141413] dark:hover:border-[#F2EFE9] transition-colors"
      >
        {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
        {paused ? 'Resume' : 'Pause'}
      </button>
    </div>
  );
}