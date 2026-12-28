import PageTransition from '../components/PageTransition';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Upload, Trash2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { extractTextFromFile, parseResumeText } from '../services/resumeParser';

export default function SetupPage() {
  const { user, credits, setCredits, setLiveSession, showToast, openAuthModal } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState('');
  const [experience, setExperience] = useState('');
  const [mode, setMode] = useState('Technical Interview');
  const [difficulty, setDifficulty] = useState('Mid-Level');
  const [durationMinutes, setDurationMinutes] = useState(5);
  const creditCost = durationMinutes * 10;
  const [parsing, setParsing] = useState(false);
  const [starting, setStarting] = useState(false);
  const [resume, setResume] = useState(null);
  const [newProj, setNewProj] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [errors, setErrors] = useState({});

  const clearError = (key) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    clearError('resume');
    const lower = (file.name || '').toLowerCase();
    const validExt = lower.endsWith('.pdf') || lower.endsWith('.txt') || lower.endsWith('.md');
    if (!validExt) {
      setErrors((prev) => ({ ...prev, resume: 'Only PDF, TXT, or Markdown (.md) files are supported.' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, resume: 'Resume file must be 5 MB or smaller.' }));
      return;
    }
    setParsing(true);
    try {
      const token = localStorage.getItem('auraprep_token');
      if (token) {
        try {
          const formData = new FormData();
          formData.append('resume', file);
          const res = await api.post('/interviews/analyze-resume', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          if (res.data) {
            const parsedReal = (res.data.wordCount || 0) >= 15;
            setResume({ ...res.data, parsedReal });
            showToast(parsedReal ? 'Resume parsed successfully!' : 'Limited text found—you can add skills/projects below.', parsedReal ? 'success' : 'info');
            return;
          }
        } catch {
          // Fall back to client-side parsing if backend is unavailable
        }
      }
      const text = await extractTextFromFile(file);
      const parsed = parseResumeText(text);
      setResume({ filename: file.name, ...parsed });
      showToast(parsed.parsedReal ? 'Resume parsed successfully!' : 'Limited text found—you can add skills/projects below.', parsed.parsedReal ? 'success' : 'info');
    } catch {
      setResume({ filename: file.name, wordCount: 0, projects: [], skills: [], experienceSummary: '', parsedReal: false });
      showToast('Could not read file—try text-based PDF or .txt', 'info');
    } finally {
      setParsing(false);
    }
  };

  const addProject = () => {
    if (!resume) return;
    const val = newProj.trim();
    if (val.length < 2) {
      return setErrors((prev) => ({ ...prev, project: 'Project name must be at least 2 characters.' }));
    }
    if (resume.projects.some((p) => p.toLowerCase() === val.toLowerCase())) {
      return setErrors((prev) => ({ ...prev, project: 'This project is already listed.' }));
    }
    clearError('project');
    setResume({ ...resume, projects: [...resume.projects, val] });
    setNewProj('');
  };

  const addSkill = () => {
    if (!resume) return;
    const val = newSkill.trim();
    if (val.length < 2) {
      return setErrors((prev) => ({ ...prev, skill: 'Skill must be at least 2 characters.' }));
    }
    if (resume.skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      return setErrors((prev) => ({ ...prev, skill: 'This skill is already listed.' }));
    }
    clearError('skill');
    setResume({ ...resume, skills: [...resume.skills, val] });
    setNewSkill('');
  };

  const validateSetup = () => {
    const errs = {};
    const cleanRole = role.trim();
    if (!cleanRole) errs.role = 'Target job role is required.';
    else if (cleanRole.length < 2) errs.role = 'Job role must be at least 2 characters.';
    else if (cleanRole.length > 80) errs.role = 'Job role must be under 80 characters.';
    else if (!/[a-zA-Z]/.test(cleanRole)) errs.role = 'Enter a valid job role name.';

    const cleanExp = experience.trim();
    if (cleanExp && cleanExp.length > 40) errs.experience = 'Experience must be under 40 characters.';

    setErrors((prev) => ({ ...prev, ...errs }));
    return Object.keys(errs).length === 0;
  };

  const startInterview = async () => {
    if (starting || parsing) return;
    if (!user?.loggedIn || !localStorage.getItem('auraprep_token')) {
      showToast('Please sign in to start an interview.', 'error');
      return openAuthModal('signin');
    }
    if (!validateSetup()) return;
    if (credits < creditCost) {
      showToast(`Not enough credits (${creditCost} required)!`, 'error');
      return navigate('/pricing');
    }
    // Unlock mobile browser speechSynthesis synchronously on user tap
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const unlock = new SpeechSynthesisUtterance(' ');
        unlock.volume = 0;
        window.speechSynthesis.speak(unlock);
      } catch {
        // Ignore if blocked
      }
    }
    setStarting(true);
    try {
      const res = await api.post('/interviews/start', {
        role: role.trim(),
        experience: experience.trim() || 'Fresher',
        difficulty,
        mode,
        durationMinutes,
        resumeMeta: resume ? {
          filename: resume.filename || '',
          projects: resume.projects || [],
          skills: resume.skills || [],
          experienceSummary: resume.experienceSummary || ''
        } : {}
      });
      if (res.data?.interview) {
        if (typeof res.data.credits === 'number') setCredits(res.data.credits);
        const iv = res.data.interview;
        setLiveSession({
          _id: iv._id,
          role: iv.role,
          experience: iv.experience,
          mode: iv.mode,
          difficulty: iv.difficulty,
          durationMinutes: iv.durationMinutes || durationMinutes,
          summary: resume ? `Resume-based ${mode}` : `Role-based ${mode}`,
          date: new Date(iv.createdAt || Date.now()).toLocaleDateString('en-GB'),
          questions: (iv.questions || []).map((q) => ({ ...q, answer: '', score: 0, confidence: 0, communication: 0, correctness: 0, feedback: '' }))
        });
        navigate('/interview');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        showToast('Session expired. Please sign in again.', 'error');
        return openAuthModal('signin');
      }
      if (err.response?.status === 402) {
        showToast('Not enough credits!', 'error');
        return navigate('/pricing');
      }
      showToast(err.response?.data?.message || 'Unable to start interview. Ensure backend & database are running.', 'error');
    } finally {
      setStarting(false);
    }
  };

  return (
    <PageTransition className="px-4 sm:px-6 py-10">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C84B31] dark:text-[#E06D53] mb-2">Interview Preparation</p>
            <h1 className="font-serif-display text-4xl sm:text-5xl leading-tight">Customize your interview</h1>
            <p className="text-sm text-[#6B6860] dark:text-[#9A968E] mt-3 leading-relaxed">
              Specify your target role and optionally upload your resume so every question reflects your experience and core skills.
            </p>
          </div>
          <div className="studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-5 space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6B6860] dark:text-[#9A968E]">Session Duration</span>
              <span className="font-mono font-semibold">{durationMinutes} Minutes</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6860] dark:text-[#9A968E]">Session Cost</span>
              <span className="font-mono font-semibold text-[#C84B31] dark:text-[#E06D53]">{creditCost} Credits (10/min)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6860] dark:text-[#9A968E]">Available Balance</span>
              <span className="font-mono font-semibold">{credits} Credits</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] p-6 sm:p-8 space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1.5">Target Role *</label>
            <input
              value={role}
              onChange={(e) => { setRole(e.target.value); clearError('role'); }}
              placeholder="e.g. Frontend Developer, Backend Engineer"
              className={`w-full px-3.5 py-2.5 rounded-md border bg-[#F7F5F0] dark:bg-[#0F1012] text-sm focus:outline-none ${
                errors.role ? 'border-[#991B1B] dark:border-rose-500' : 'border-[#E4DFD5] dark:border-[#282B30] focus:border-[#C84B31]'
              }`}
            />
            {errors.role && <p className="text-[11px] text-[#991B1B] dark:text-rose-400 mt-1">{errors.role}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1.5">Experience</label>
            <input
              value={experience}
              onChange={(e) => { setExperience(e.target.value); clearError('experience'); }}
              placeholder="e.g. Fresher, 2 years"
              className={`w-full px-3.5 py-2.5 rounded-md border bg-[#F7F5F0] dark:bg-[#0F1012] text-sm focus:outline-none ${
                errors.experience ? 'border-[#991B1B] dark:border-rose-500' : 'border-[#E4DFD5] dark:border-[#282B30] focus:border-[#C84B31]'
              }`}
            />
            {errors.experience && <p className="text-[11px] text-[#991B1B] dark:text-rose-400 mt-1">{errors.experience}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1.5">Interview Mode</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {['Technical Interview', 'HR Interview'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`py-2.5 px-3 rounded-md border text-xs sm:text-sm font-medium transition-colors ${
                    mode === m
                      ? 'border-[#141413] dark:border-[#F2EFE9] bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012]'
                      : 'border-[#E4DFD5] dark:border-[#282B30] bg-[#F7F5F0] dark:bg-[#0F1012] text-[#6B6860] dark:text-[#9A968E]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1.5">Session Duration</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[3, 5, 10, 15].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDurationMinutes(mins)}
                  className={`py-2 px-2 rounded-md border font-mono text-xs font-semibold transition-colors ${
                    durationMinutes === mins
                      ? 'border-[#C84B31] bg-[#C84B31]/10 text-[#C84B31] dark:text-[#E06D53]'
                      : 'border-[#E4DFD5] dark:border-[#282B30] bg-[#F7F5F0] dark:bg-[#0F1012] text-[#6B6860] dark:text-[#9A968E]'
                  }`}
                >
                  <span className="block">{mins} Min</span>
                  <span className="block text-[10px] opacity-75">{mins * 10} CR</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1.5">Difficulty</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'Fresher', label: 'Fresher' },
                { val: 'Mid-Level', label: 'Mid-Level' },
                { val: 'Senior', label: 'Senior' }
              ].map((d) => (
                <button
                  key={d.val}
                  type="button"
                  onClick={() => setDifficulty(d.val)}
                  className={`py-2 px-3 rounded-md border text-xs sm:text-sm font-medium transition-colors ${
                    difficulty === d.val
                      ? 'border-[#C84B31] bg-[#C84B31]/10 text-[#C84B31] dark:text-[#E06D53]'
                      : 'border-[#E4DFD5] dark:border-[#282B30] bg-[#F7F5F0] dark:bg-[#0F1012] text-[#6B6860] dark:text-[#9A968E]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B6860] dark:text-[#9A968E] mb-1.5">Resume (Optional)</label>
            <label className="block border border-dashed border-[#C9C2B6] dark:border-[#3A3E46] hover:border-[#C84B31] rounded-lg p-5 text-center cursor-pointer transition-colors bg-[#F7F5F0]/60 dark:bg-[#0F1012]/60">
              <input type="file" accept=".pdf,.txt,.md" onChange={handleFile} className="hidden" />
              <Upload className="w-4 h-4 text-[#C84B31] mx-auto mb-1.5" />
              <p className="text-sm font-medium">{parsing ? 'Parsing resume...' : resume ? resume.filename : 'Upload PDF, TXT, or Markdown (Max 5 MB)'}</p>
            </label>
            {errors.resume && <p className="text-[11px] text-[#991B1B] dark:text-rose-400 mt-1.5">{errors.resume}</p>}
          </div>

          <AnimatePresence>
            {resume && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="bg-[#F7F5F0] dark:bg-[#0F1012] rounded-lg border border-[#E4DFD5] dark:border-[#282B30] p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[11px] uppercase text-[#6B6860] dark:text-[#9A968E]">Extracted ({resume.wordCount} words)</span>
                    <button type="button" onClick={() => setResume(null)} className="text-xs text-[#991B1B] dark:text-rose-400 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remove</button>
                  </div>
                  <div className="space-y-1.5">
                    <AnimatePresence>
                      {resume.projects.map((p, i) => (
                        <motion.div
                          key={`${p}-${i}`}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.18 }}
                          className="flex justify-between items-center bg-white dark:bg-[#17191C] border border-[#E4DFD5] dark:border-[#282B30] rounded-md px-2.5 py-1.5 text-xs"
                        >
                          <span>{p}</span>
                          <button type="button" aria-label="Remove project" onClick={() => setResume({ ...resume, projects: resume.projects.filter((_, idx) => idx !== i) })}>×</button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <div className="flex gap-1.5">
                      <input value={newProj} onChange={(e) => { setNewProj(e.target.value); clearError('project'); }} placeholder="Add project..." className="min-w-0 flex-1 px-2.5 py-1.5 rounded-md border border-[#E4DFD5] dark:border-[#282B30] bg-white dark:bg-[#17191C] text-xs" />
                      <button type="button" onClick={addProject} className="px-3 py-1.5 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] text-xs font-medium">+ Add</button>
                    </div>
                    {errors.project && <p className="text-[11px] text-[#991B1B] dark:text-rose-400">{errors.project}</p>}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <AnimatePresence>
                      {resume.skills.map((s, i) => (
                        <motion.span
                          key={`${s}-${i}`}
                          layout
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.75 }}
                          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-[#17191C] border border-[#E4DFD5] dark:border-[#282B30] font-mono text-[11px]"
                        >
                          {s} <button type="button" aria-label="Remove skill" onClick={() => setResume({ ...resume, skills: resume.skills.filter((_, idx) => idx !== i) })}>×</button>
                        </motion.span>
                      ))}
                    </AnimatePresence>
                  </div>
                  <div className="flex gap-1.5">
                    <input value={newSkill} onChange={(e) => { setNewSkill(e.target.value); clearError('skill'); }} placeholder="Add skill..." className="min-w-0 flex-1 px-2.5 py-1.5 rounded-md border border-[#E4DFD5] dark:border-[#282B30] bg-white dark:bg-[#17191C] text-xs" />
                    <button type="button" onClick={addSkill} className="px-3 py-1.5 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] text-xs font-medium">+ Add</button>
                  </div>
                  {errors.skill && <p className="text-[11px] text-[#991B1B] dark:text-rose-400">{errors.skill}</p>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            disabled={parsing || starting}
            onClick={startInterview}
            className="w-full py-3 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] hover:bg-[#C84B31] dark:hover:bg-[#E06D53] dark:hover:text-white disabled:opacity-60 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            {starting ? 'Starting Session...' : `Start Interview (${creditCost} Credits)`} <ArrowRight className="w-4 h-4" />
          </motion.button>
        </motion.div>
      </div>
    </PageTransition>
  );
}