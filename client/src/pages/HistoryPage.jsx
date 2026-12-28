import PageTransition from '../components/PageTransition';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Trash2, Search, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';

export default function HistoryPage() {
  const { history, setHistory, setActiveReport, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const navigate = useNavigate();

  const filtered = history.filter((h) => {
    const okMode = filter === 'All' || h.mode === filter;
    const okQuery = !query || `${h.role} ${h.mode} ${h.summary}`.toLowerCase().includes(query.toLowerCase());
    return okMode && okQuery;
  });

  const handleDelete = async (e, item) => {
    e.stopPropagation();
    const id = item._id || item.id;
    setHistory((h) => h.filter((x) => (x._id || x.id) !== id));
    showToast('Deleted', 'info');
    if (item._id && localStorage.getItem('auraprep_token')) {
      try {
        await api.delete(`/interviews/${item._id}`);
      } catch {
        // Ignore if already deleted or offline
      }
    }
  };

  return (
    <PageTransition className="px-4 sm:px-6 py-10 max-w-5xl mx-auto">
      <div className="pb-6 mb-6 border-b border-[#E4DFD5] dark:border-[#282B30]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C84B31] dark:text-[#E06D53] mb-1">Session Archive</p>
        <h1 className="font-serif-display text-4xl">Past Interviews</h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6B6860] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by role or mode..."
            className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[#E4DFD5] dark:border-[#282B30] bg-white dark:bg-[#17191C] text-sm focus:outline-none focus:border-[#C84B31]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Technical Interview', 'HR Interview'].map((m) => (
            <button
              key={m}
              onClick={() => setFilter(m)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors ${
                filter === m
                  ? 'bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] border-transparent'
                  : 'bg-white dark:bg-[#17191C] border-[#E4DFD5] dark:border-[#282B30]'
              }`}
            >
              {m === 'All' ? 'All' : m.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-10 text-center text-sm text-[#6B6860] dark:text-[#9A968E]"
            >
              No matching interviews found.
            </motion.div>
          ) : (
            filtered.map((item, i) => (
              <motion.div
                key={item._id || item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.04, duration: 0.28 }}
                whileHover={{ y: -2 }}
                onClick={() => { setActiveReport(item); navigate('/report'); }}
                className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-5 flex items-center justify-between gap-4 cursor-pointer hover:border-[#141413] dark:hover:border-[#F2EFE9] transition-colors"
              >
                <div className="min-w-0">
                  <h3 className="font-semibold text-base flex items-center gap-1.5 truncate">
                    {item.role} <ArrowUpRight className="w-3.5 h-3.5 text-[#6B6860] shrink-0" />
                  </h3>
                  <p className="font-mono text-xs text-[#6B6860] dark:text-[#9A968E] mt-0.5 truncate">{item.summary} · {item.date}</p>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <span className="font-mono text-sm font-semibold px-2.5 py-1 rounded-md bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] text-[#1F4E3D] dark:text-emerald-400">
                    {Number(item.overall || 0).toFixed(1)}/10
                  </span>
                  <button
                    type="button"
                    aria-label="Delete interview"
                    onClick={(e) => handleDelete(e, item)}
                    className="p-2 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/30 text-[#6B6860] hover:text-[#991B1B]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}