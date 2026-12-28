import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useApp } from '../context/AppContext';
import BreakdownCard from '../components/BreakdownCard';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

export default function ReportPage() {
  const { activeReport } = useApp();
  if (!activeReport) {
    return (
      <PageTransition className="px-4 py-16 max-w-xl mx-auto text-center">
        <div className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-8">
          <h2 className="font-serif-display text-3xl mb-2">No Report Selected</h2>
          <p className="text-sm text-[#6B6860] dark:text-[#9A968E] mb-6">Complete an interview or select a past session from your archive.</p>
          <div className="flex justify-center gap-3">
            <Link to="/setup" className="px-5 py-2.5 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] text-sm font-semibold">Start Session</Link>
            <Link to="/history" className="px-5 py-2.5 rounded-md border border-[#E4DFD5] dark:border-[#282B30] text-sm font-semibold">View Archive</Link>
          </div>
        </div>
      </PageTransition>
    );
  }

  const questions = activeReport.questions || [];
  const data = {
    labels: questions.map((_, i) => `Q${i + 1}`),
    datasets: [{
      label: 'Score',
      data: questions.map((q) => Number(q.score || 0)),
      borderColor: '#C84B31',
      backgroundColor: 'rgba(200, 75, 49, 0.14)',
      fill: true,
      tension: 0.35
    }]
  };

  return (
    <PageTransition className="px-4 sm:px-6 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-4 pb-6 mb-6 border-b border-[#E4DFD5] dark:border-[#282B30]">
          <div className="flex items-center gap-3">
            <Link to="/history" className="no-print w-9 h-9 rounded-md bg-white dark:bg-[#17191C] border border-[#E4DFD5] dark:border-[#282B30] flex items-center justify-center hover:border-[#141413] dark:hover:border-[#F2EFE9]">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#C84B31] dark:text-[#E06D53]">Performance Scorecard</p>
              <h1 className="font-serif-display text-3xl sm:text-4xl">{activeReport.role}</h1>
              <p className="font-mono text-xs text-[#6B6860] dark:text-[#9A968E]">{activeReport.mode} · {activeReport.date}</p>
            </div>
          </div>
          <button onClick={() => window.print()} className="no-print px-4 py-2.5 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] text-xs font-semibold flex items-center gap-2 hover:bg-[#C84B31] dark:hover:bg-[#E06D53] dark:hover:text-white transition-colors">
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 160, damping: 18 }}
              className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-6"
            >
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-2">Overall Score</p>
              <div className="flex items-baseline gap-2">
                <p className="font-serif-display text-6xl text-[#141413] dark:text-[#F2EFE9]">{Number(activeReport.overall || 0).toFixed(1)}</p>
                <span className="font-mono text-sm text-[#6B6860] dark:text-[#9A968E]">/ 10</span>
              </div>
            </motion.div>
            <div className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-6 space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E]">Dimension Breakdown</h3>
              {[
                { label: 'Confidence', val: activeReport.confidence },
                { label: 'Communication', val: activeReport.communication },
                { label: 'Correctness', val: activeReport.correctness }
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span>{s.label}</span>
                    <span className="font-mono font-semibold">{Number(s.val || 0).toFixed(1)}</span>
                  </div>
                  <div className="h-1.5 bg-[#F7F5F0] dark:bg-[#0F1012] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Number(s.val || 0) * 10)}%` }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full bg-[#C84B31] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-6">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-4">Question-by-Question Trend</h3>
              <div className="h-56">
                <Line data={data} options={{ responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 10 } } }} />
              </div>
            </div>
            <div className="space-y-4">
              {questions.map((q, i) => (
                <BreakdownCard key={i} item={q} index={i} mode={activeReport.mode} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}