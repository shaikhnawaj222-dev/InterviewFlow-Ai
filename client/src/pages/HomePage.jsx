import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText, Mic, BarChart3, Coins, Sparkles } from 'lucide-react';
import PageTransition from '../components/PageTransition';

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.09,
      type: 'spring',
      stiffness: 130,
      damping: 18
    }
  })
};

export default function HomePage() {
  return (
    <PageTransition className="px-4 sm:px-6 pt-10 pb-16">
      <div className="max-w-6xl mx-auto">
        {/* Editorial Split Hero with subtle architectural dot grid */}
        <section className="studio-grid-bg rounded-2xl border border-[#E4DFD5] dark:border-[#282B30] bg-white/60 dark:bg-[#141518]/70 p-5 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center overflow-hidden">
          <div className="lg:col-span-7">
            <motion.div
              variants={reveal} initial="hidden" animate="show" custom={0}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7F5F0] dark:bg-[#1C1E22] border border-[#E4DFD5] dark:border-[#282B30] font-mono text-[11px] uppercase tracking-[0.14em] text-[#B33A22] dark:text-[#E06D53] mb-5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#C84B31] animate-pulse" />
              Resume-Grounded Interview Studio
            </motion.div>
            <motion.h1
              variants={reveal} initial="hidden" animate="show" custom={1}
              className="font-serif-display text-4xl sm:text-6xl lg:text-[66px] leading-[1.04] sm:leading-[1.02] text-[#141413] dark:text-[#F2EFE9]"
            >
              Practice interviews{' '}
              <span className="relative inline-block italic text-[#C84B31] dark:text-[#E06D53]">
                built around
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.55, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 right-0 -bottom-1 h-[2px] bg-[#C84B31]/60 origin-left"
                />
              </span>{' '}
              your actual work.
            </motion.h1>
            <motion.p
              variants={reveal} initial="hidden" animate="show" custom={2}
              className="mt-5 text-base sm:text-lg text-[#6B6860] dark:text-[#9A968E] max-w-xl leading-relaxed"
            >
              Upload your PDF resume, answer role-specific technical and behavioral questions aloud, and get concrete feedback on clarity, accuracy, and filler words.
            </motion.p>
            <motion.div
              variants={reveal} initial="hidden" animate="show" custom={3}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.96 }}>
                <Link
                  to="/setup"
                  className="group px-6 py-3.5 rounded-md bg-[#C84B31] hover:bg-[#B03E26] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-md transition-colors"
                >
                  Start a Session
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.96 }}>
                <Link
                  to="/history"
                  className="px-6 py-3.5 rounded-md bg-white dark:bg-[#17191C] border border-[#E4DFD5] dark:border-[#282B30] text-sm font-semibold hover:border-[#141413] dark:hover:border-[#F2EFE9] transition-colors inline-block"
                >
                  View Archive
                </Link>
              </motion.div>
            </motion.div>
            <motion.div
              variants={reveal} initial="hidden" animate="show" custom={4}
              className="mt-8 pt-6 border-t border-[#E4DFD5] dark:border-[#282B30] flex flex-wrap gap-6 text-xs text-[#6B6860] dark:text-[#9A968E]"
            >
              <div><strong className="font-mono text-[#141413] dark:text-[#F2EFE9] mr-1">PDF</strong> Resume Parsing</div>
              <div><strong className="font-mono text-[#141413] dark:text-[#F2EFE9] mr-1">LIVE</strong> Voice Coaching</div>
              <div><strong className="font-mono text-[#141413] dark:text-[#F2EFE9] mr-1">STAR</strong> Ideal Answers</div>
            </motion.div>
          </div>

          {/* High-Contrast Dark Studio Telemetry Card with ambient float */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.22, type: 'spring', stiffness: 120, damping: 18 }}
            className="lg:col-span-5 relative"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
              whileHover={{ y: -8, scale: 1.01 }}
              className="relative"
            >
              <div className="hidden sm:block absolute -inset-2 rounded-2xl bg-[#C84B31]/14 dark:bg-[#E06D53]/12 -z-10 translate-x-2.5 translate-y-2.5" />
              <div className="bg-[#141413] dark:bg-[#1B1D21] text-[#F7F5F0] rounded-xl border border-[#282B30] p-6 shadow-2xl">
                <div className="flex items-center justify-between pb-4 border-b border-[#282B30]">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#9A968E]">Live Evaluation Preview</p>
                    <p className="text-sm font-semibold mt-0.5">Frontend Developer · Mid-Level</p>
                  </div>
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                    className="font-mono text-xs px-2.5 py-1 rounded-md bg-[#1F4E3D]/40 border border-[#2D6A54] text-emerald-300 font-semibold"
                  >
                    8.4 / 10
                  </motion.span>
                </div>

                <div className="py-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {['React', 'Node.js', 'MongoDB'].map((tag, idx) => (
                        <motion.span
                          key={tag}
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.35 + idx * 0.08 }}
                          whileHover={{ scale: 1.08, borderColor: '#E06D53' }}
                          className="font-mono text-[10px] px-2 py-0.5 rounded-sm bg-[#22252A] text-[#D6D2C9] border border-[#32363E] cursor-default"
                        >
                          {tag}
                        </motion.span>
                      ))}
                    </div>
                    <div className="flex items-end gap-0.5 h-4">
                      {[6, 13, 17, 9, 15, 7].map((h, i) => (
                        <motion.span
                          key={i}
                          animate={{ height: [h * 0.4, h, h * 0.55] }}
                          transition={{ repeat: Infinity, duration: 0.95, delay: i * 0.11 }}
                          className="w-1 bg-[#E06D53] rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm font-medium leading-snug text-[#F2EFE9]">
                    “Walk me through the state architecture in your E-Commerce project and how you prevented unnecessary re-renders.”
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {[
                      { k: 'Confidence', v: '8.2' },
                      { k: 'Clarity', v: '8.6' },
                      { k: 'Fillers', v: '0' }
                    ].map((m, idx) => (
                      <motion.div
                        key={m.k}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45 + idx * 0.09, type: 'spring', stiffness: 160 }}
                        whileHover={{ y: -2, borderColor: '#E06D53' }}
                        className="rounded-md bg-[#1C1E22] border border-[#282B30] p-2.5 transition-colors"
                      >
                        <p className="text-[10px] text-[#9A968E] uppercase font-mono">{m.k}</p>
                        <p className="font-mono text-sm font-semibold mt-0.5 text-white">{m.v}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
                <div className="pt-3 border-t border-[#282B30] flex items-center justify-between text-xs text-[#9A968E]">
                  <span>Printable PDF report included</span>
                  <Link to="/report" className="font-semibold text-[#E06D53] inline-flex items-center gap-1 hover:underline">
                    Inspect sample <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* 3-Step Bordered Editorial Cards */}
        <section className="py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { num: '01', title: 'Select Role & Resume', desc: 'Choose your target role, experience level, and mode. Upload a PDF or TXT resume to personalize every question.' },
              { num: '02', title: 'Speak or Write Live', desc: 'Choose a 3, 5, 10, or 15-minute timed session and answer tailored questions with optional voice dictation.' },
              { num: '03', title: 'Review Scorecard', desc: 'Inspect per-question feedback, ideal STAR/technical structures, score trends, and export a clean PDF.' }
            ].map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.1, type: 'spring', stiffness: 120, damping: 18 }}
                whileHover={{ y: -6, scale: 1.01 }}
                className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-6 hover:border-[#C84B31] transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-serif-display text-3xl text-[#C84B31] dark:text-[#E06D53]">{step.num}</span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#6B6860] dark:text-[#9A968E]">Step</span>
                </div>
                <h2 className="text-lg font-semibold mb-2">{step.title}</h2>
                <p className="text-sm text-[#6B6860] dark:text-[#9A968E] leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="py-12 border-t border-[#E4DFD5] dark:border-[#282B30]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C84B31] dark:text-[#E06D53] mb-1">Capabilities</p>
              <h2 className="font-serif-display text-3xl sm:text-4xl">Everything inside the studio</h2>
            </div>
            <Link to="/setup" className="text-sm font-semibold text-[#C84B31] dark:text-[#E06D53] inline-flex items-center gap-1 hover:underline">
              Open Interview Studio <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { code: 'CAP—01', img: '/images/cap-resume.png', title: 'Resume Parsing', desc: 'Extracts skills, projects, and experience directly from PDF or TXT resumes.' },
              { code: 'CAP—02', img: '/images/cap-evaluation.png', title: 'Answer Evaluation', desc: 'Scores confidence, communication, correctness, and filler word count.' },
              { code: 'CAP—03', img: '/images/cap-report.png', title: 'Printable PDF Reports', desc: 'Clean analytics layout with ideal answer structures for every question.' },
              { code: 'CAP—04', img: '/images/cap-analytics.png', title: 'Session Archive', desc: 'Track score progression across technical and HR practice rounds.' }
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.08, type: 'spring', stiffness: 120, damping: 18 }}
                whileHover={{ y: -5, scale: 1.01 }}
                className="studio-card group bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-5 flex flex-col sm:flex-row items-center gap-5 hover:border-[#C84B31] transition-colors"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  width="144"
                  height="96"
                  loading="lazy"
                  decoding="async"
                  className="w-full sm:w-36 h-24 object-contain rounded-lg bg-[#F7F5F0] p-2 shrink-0 transition-transform duration-300 group-hover:scale-108 group-hover:-rotate-1"
                />
                <div>
                  <span className="font-mono text-[10px] text-[#6B6860] dark:text-[#9A968E]">{item.code}</span>
                  <h3 className="font-semibold text-base mb-1">{item.title}</h3>
                  <p className="text-sm text-[#6B6860] dark:text-[#9A968E] leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Quick Routes */}
        <section className="pt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: FileText, title: 'Technical Mode', desc: 'Architecture & stack depth', to: '/setup' },
            { icon: Mic, title: 'HR & Behavioral', desc: 'STAR structure coaching', to: '/setup' },
            { icon: BarChart3, title: 'Analytics Archive', desc: 'Past session scorecards', to: '/history' },
            { icon: Coins, title: 'Credit Packs', desc: 'Flexible top-up plans', to: '/pricing' }
          ].map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 140, damping: 18 }}
              whileHover={{ y: -4 }}
            >
              <Link
                to={c.to}
                className="group studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-5 hover:border-[#C84B31] transition-colors flex items-start justify-between gap-3"
              >
                <div>
                  <h3 className="font-semibold text-sm">{c.title}</h3>
                  <p className="text-xs text-[#6B6860] dark:text-[#9A968E] mt-1">{c.desc}</p>
                </div>
                <c.icon className="w-4 h-4 text-[#C84B31] dark:text-[#E06D53] shrink-0 mt-0.5 transition-transform duration-200 group-hover:scale-115 group-hover:-rotate-6" />
              </Link>
            </motion.div>
          ))}
        </section>

        {/* High-Contrast Studio CTA Banner */}
        <motion.section
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          className="mt-14 rounded-2xl bg-[#141413] dark:bg-[#1B1D21] text-[#F7F5F0] border border-[#282B30] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#E06D53] mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Ready to practice?
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl">Turn your resume into your next mock interview.</h2>
          </div>
          <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} className="shrink-0">
            <Link
              to="/setup"
              className="group px-6 py-3.5 rounded-md bg-[#C84B31] hover:bg-[#B03E26] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              Launch Studio <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.section>
      </div>
    </PageTransition>
  );
}