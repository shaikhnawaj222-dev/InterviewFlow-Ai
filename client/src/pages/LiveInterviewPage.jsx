import PageTransition from '../components/PageTransition';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, Volume2, VolumeX, RotateCcw, Flag } from 'lucide-react';
import { useApp, normalizeInterview } from '../context/AppContext';
import api from '../services/api';
import TimerRing from '../components/TimerRing';
import MicVisualizer from '../components/MicVisualizer';
import { countFillerWords } from '../utils/questionEngine';

export default function LiveInterviewPage() {
  const { liveSession, setLiveSession, setHistory, setActiveReport, showToast } = useApp();
  const navigate = useNavigate();

  const totalSeconds = (liveSession?.durationMinutes || 5) * 60;
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [evaluated, setEvaluated] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [paused, setPaused] = useState(false);
  const [gender, setGender] = useState('female');
  const [muted, setMuted] = useState(false);
  const [recording, setRecording] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [voices, setVoices] = useState([]);
  const [micStatus, setMicStatus] = useState('');
  const recRef = useRef(null);
  const answerRef = useRef('');
  const sessionInitRef = useRef(null);
  const shouldRecordRef = useRef(false);
  const finalSpeechRef = useRef('');
  const lastFinalChunkRef = useRef('');

  useEffect(() => {
    answerRef.current = answer;
  }, [answer]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  useEffect(() => {
    return () => {
      shouldRecordRef.current = false;
      recRef.current?.stop();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (!liveSession) {
      navigate('/setup');
      return;
    }
    if (sessionInitRef.current !== liveSession._id) {
      sessionInitRef.current = liveSession._id;
      setTimeLeft((liveSession.durationMinutes || 5) * 60);
      setIndex(0);
      setPaused(false);
    }
  }, [liveSession, navigate]);

  const current = liveSession?.questions?.[index];

  const pickVoiceForGender = (targetGender) => {
    const list = voices.length ? voices : (window.speechSynthesis?.getVoices() || []);
    const enVoices = list.filter((v) => v.lang?.toLowerCase().startsWith('en'));
    const localEn = enVoices.filter((v) => v.localService);
    const pool = localEn.length ? localEn : (enVoices.length ? enVoices : list);
    if (!pool.length) return null;

    const maleRe = /\b(male|david|mark|george|daniel|ryan|guy|alex|rishi|prabhat|madhur|james|liam|andrew|christopher|eric|roger|steffan|ravi|hemant)\b/i;
    const femaleRe = /\b(female|zira|samantha|victoria|karen|hazel|susan|aria|jenny|neerja|heera|swara|libby|sonia|natasha|ava|emma|michelle|kalpana|priya)\b/i;

    if (targetGender === 'male') {
      return (
        enVoices.find((v) => maleRe.test(v.name))
        || (pool.length > 1 ? pool.find((v) => !femaleRe.test(v.name) && v !== pool[0]) : null)
        || (pool.length > 1 ? pool[1] : pool[0])
      );
    }
    return (
      enVoices.find((v) => femaleRe.test(v.name))
      || (pool.length > 1 ? pool.find((v) => !maleRe.test(v.name)) : null)
      || pool[0]
    );
  };

  const speak = (text, overrideGender = gender, forceUnmuted = false) => {
    if ((!forceUnmuted && muted) || !('speechSynthesis' in window) || !text) return;
    try {
      // Must remain synchronous inside user click handlers so mobile Safari/Chrome allows audio
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      window.speechSynthesis.resume();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-IN';
      u.rate = overrideGender === 'female' ? 1.0 : 0.94;
      u.pitch = overrideGender === 'female' ? 1.2 : 0.7;
      const chosen = pickVoiceForGender(overrideGender);
      if (chosen) {
        u.voice = chosen;
        u.lang = chosen.lang || 'en-IN';
      }
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech synthesis errors on restricted browsers
    }
  };

  useEffect(() => {
    if (!current) return;
    shouldRecordRef.current = false;
    recRef.current?.stop();
    setRecording(false);
    setEvaluated(false);
    setFeedback(null);
    setAnswer('');
    answerRef.current = '';
    speak(current.question);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, current?.question]);

  useEffect(() => {
    if (paused || finishing || !current) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [paused, finishing, current]);

  const finishSession = async () => {
    if (finishing || !liveSession?._id) return;
    setFinishing(true);
    shouldRecordRef.current = false;
    setRecording(false);
    recRef.current?.stop();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();

    try {
      // If the user typed something on the current question before time expired, submit it first
      if (!evaluated && answerRef.current.trim()) {
        try {
          await api.post(`/interviews/${liveSession._id}/answer`, {
            questionIndex: index,
            answer: answerRef.current
          });
        } catch {
          // Proceed to finalize report even if last partial answer fails
        }
      }
      const compRes = await api.post(`/interviews/${liveSession._id}/complete`);
      const report = normalizeInterview(compRes.data?.interview);
      if (!report) throw new Error('Failed to load report');
      setHistory((h) => [report, ...h]);
      setActiveReport(report);
      navigate('/report');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to finalize interview report.', 'error');
      setFinishing(false);
    }
  };

  useEffect(() => {
    if (timeLeft === 0 && !finishing && current) {
      showToast('Session time is up! Generating your report...', 'info');
      finishSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, finishing, current]);

  if (!liveSession || !current) return null;

  const words = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const fillers = countFillerWords(answer);
  const answeredCount = liveSession.questions.filter((q) => q.feedback || q.answer).length;

  const toggleMic = () => {
    if (recording) {
      shouldRecordRef.current = false;
      setMicStatus('');
      recRef.current?.stop();
      setRecording(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      const msg = 'Voice typing is not supported in this browser. Open in Chrome or Safari, or type your answer.';
      setMicStatus(msg);
      return showToast(msg, 'info');
    }

    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setMicStatus('Listening...');

    const isTouchDevice = /Android|iPad|iPhone|iPod/i.test(navigator.userAgent);
    const startRecognizer = () => {
      const rec = new SR();
      rec.continuous = !isTouchDevice;
      rec.interimResults = true;
      rec.lang = navigator.language?.startsWith('en') ? navigator.language : 'en-US';

      const base = answerRef.current ? answerRef.current.trimEnd() : '';

      rec.onresult = (e) => {
        const finals = [];
        let interim = '';
        let prevFinal = '';
        for (let i = 0; i < e.results.length; i++) {
          const piece = (e.results[i][0]?.transcript || '').trim();
          if (!piece) continue;
          if (e.results[i].isFinal) {
            // Guard against Android Chrome repeating the exact same final segment
            if (piece !== prevFinal) {
              finals.push(piece);
              prevFinal = piece;
            }
          } else {
            interim += (interim ? ' ' : '') + piece;
          }
        }
        const combined = [base, ...finals, interim.trim()].filter(Boolean).join(' ');
        setAnswer(combined);
      };

      rec.onerror = (ev) => {
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          shouldRecordRef.current = false;
          setRecording(false);
          const msg = 'Mic blocked. Allow microphone permission or open in Chrome/Safari.';
          setMicStatus(msg);
          showToast(msg, 'error');
        } else if (ev.error === 'network') {
          shouldRecordRef.current = false;
          setRecording(false);
          setMicStatus('Speech service network error. Please type or retry.');
        } else if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
          shouldRecordRef.current = false;
          setRecording(false);
          setMicStatus(`Mic error: ${ev.error}`);
        }
      };

      rec.onend = () => {
        if (shouldRecordRef.current && !evaluated && !finishing) {
          setTimeout(() => {
            if (!shouldRecordRef.current || evaluated || finishing) return;
            try {
              startRecognizer();
            } catch {
              shouldRecordRef.current = false;
              setRecording(false);
              setMicStatus('');
            }
          }, 250);
          return;
        }
        setRecording(false);
        setMicStatus('');
      };

      recRef.current = rec;
      rec.start();
    };

    try {
      shouldRecordRef.current = true;
      startRecognizer();
      setRecording(true);
    } catch {
      shouldRecordRef.current = false;
      setRecording(false);
      setMicStatus('Could not start mic. Please try again.');
      showToast('Could not start microphone. Please try again.', 'error');
    }
  };

  const handleEvaluate = async () => {
    if (evaluated || submitting || !liveSession?._id) return;
    setSubmitting(true);
    shouldRecordRef.current = false;
    setRecording(false);
    recRef.current?.stop();

    const submittedAnswer = answerRef.current;
    try {
      const apiRes = await api.post(`/interviews/${liveSession._id}/answer`, {
        questionIndex: index,
        answer: submittedAnswer
      });
      const res = apiRes.data?.evaluation;
      if (!res) throw new Error('Invalid evaluation response');
      const updated = [...liveSession.questions];
      updated[index] = { ...current, answer: submittedAnswer, ...res };
      setLiveSession({ ...liveSession, questions: updated });
      setFeedback(res);
      setEvaluated(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to evaluate answer. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    if (submitting || finishing) return;
    if (!evaluated) return handleEvaluate();

    if (index < liveSession.questions.length - 1) {
      setIndex((i) => i + 1);
      return;
    }

    // Fetch more questions if there is still session time remaining
    setSubmitting(true);
    try {
      const nextRes = await api.post(`/interviews/${liveSession._id}/next-question`);
      if (Array.isArray(nextRes.data?.questions) && nextRes.data.questions.length > liveSession.questions.length) {
        setLiveSession({ ...liveSession, questions: nextRes.data.questions });
        setIndex((i) => i + 1);
      } else {
        await finishSession();
      }
    } catch {
      await finishSession();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition className="px-4 sm:px-6 py-8">
      <div className="max-w-6xl mx-auto studio-card bg-white dark:bg-[#17191C] rounded-xl border border-[#E4DFD5] dark:border-[#282B30] overflow-hidden flex flex-col lg:flex-row">
        <div className="lg:w-[34%] p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4DFD5] dark:border-[#282B30] flex flex-col items-center gap-4 sm:gap-5 bg-[#FAF8F4] dark:bg-[#121417]">
          <div className="w-full flex flex-row lg:flex-col items-center justify-between lg:justify-center gap-4">
            <div className="flex flex-col items-center gap-2.5 flex-1 lg:w-full">
              <img
                src={gender === 'female' ? '/images/female-interviewer.png' : '/images/male-interviewer.png'}
                alt="AI Interviewer"
                className="w-full max-w-[160px] sm:max-w-[220px] lg:max-w-sm rounded-lg aspect-video object-cover border border-[#E4DFD5] dark:border-[#282B30]"
              />
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => { setGender('female'); setMuted(false); speak(current.question, 'female', true); }}
                  className={`px-2.5 sm:px-3 py-1 rounded-md text-[11px] sm:text-xs font-medium border transition-colors ${
                    gender === 'female'
                      ? 'bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] border-transparent'
                      : 'border-[#E4DFD5] dark:border-[#282B30]'
                  }`}
                >
                  Female
                </button>
                <button
                  type="button"
                  onClick={() => { setGender('male'); setMuted(false); speak(current.question, 'male', true); }}
                  className={`px-2.5 sm:px-3 py-1 rounded-md text-[11px] sm:text-xs font-medium border transition-colors ${
                    gender === 'male'
                      ? 'bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] border-transparent'
                      : 'border-[#E4DFD5] dark:border-[#282B30]'
                  }`}
                >
                  Male
                </button>
                <button type="button" onClick={() => setMuted((m) => !m)} aria-label="Toggle voice" className="p-1.5 rounded-md border border-[#E4DFD5] dark:border-[#282B30]">
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <button type="button" onClick={() => speak(current.question)} aria-label="Replay question" className="p-1.5 rounded-md border border-[#E4DFD5] dark:border-[#282B30]">
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="shrink-0">
              <TimerRing
                timeLeft={timeLeft}
                totalSeconds={totalSeconds}
                paused={paused}
                disabled={finishing}
                onTogglePause={() => setPaused((p) => !p)}
              />
            </div>
          </div>
          <div className="w-full max-w-xs space-y-2">
            <div className="flex justify-between font-mono text-[11px] text-[#6B6860] dark:text-[#9A968E]">
              <span>SESSION TIMER ({liveSession.durationMinutes || 5}M)</span>
              <span>ANSWERED: {answeredCount}</span>
            </div>
            <div className="h-1 bg-[#E4DFD5] dark:bg-[#282B30] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C84B31] transition-all duration-500"
                style={{ width: `${Math.max(0, Math.min(100, (timeLeft / totalSeconds) * 100))}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            disabled={finishing || submitting}
            onClick={finishSession}
            className="w-full max-w-xs py-2 rounded-md border border-[#E4DFD5] dark:border-[#282B30] text-xs font-semibold text-[#6B6860] dark:text-[#9A968E] hover:text-[#141413] dark:hover:text-[#F2EFE9] hover:border-[#141413] dark:hover:border-[#F2EFE9] inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Flag className="w-3.5 h-3.5" />
            {finishing ? 'Finalizing...' : 'End Session & View Report'}
          </button>
        </div>

        <div className="lg:w-[66%] p-6 sm:p-8 flex flex-col gap-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#6B6860] dark:text-[#9A968E]">Timed Session</p>
              <h2 className="text-lg font-semibold">{liveSession.role}</h2>
            </div>
            <span className="px-3 py-1 rounded-md bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] font-mono text-xs">
              {liveSession.mode} · {liveSession.difficulty}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="bg-[#F7F5F0] dark:bg-[#0F1012] rounded-lg p-5 border border-[#E4DFD5] dark:border-[#282B30]"
            >
              <div className="flex flex-wrap justify-between items-center gap-2 font-mono text-[11px] mb-2">
                <span className="text-[#6B6860] dark:text-[#9A968E]">QUESTION {String(index + 1).padStart(2, '0')}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setMuted(false); speak(current.question); }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-white dark:bg-[#17191C] border border-[#E4DFD5] dark:border-[#282B30] text-[10px] text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B31] transition-colors"
                  >
                    <Volume2 className="w-3 h-3 text-[#C84B31]" /> Listen
                  </button>
                  <span className="text-[#C84B31] dark:text-[#E06D53] font-medium">{current.source}</span>
                </div>
              </div>
              <p className="text-base sm:text-lg font-medium leading-snug">{current.question}</p>
            </motion.div>
          </AnimatePresence>

          <textarea
            value={answer}
            disabled={evaluated || finishing}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your response or use the microphone to dictate..."
            rows={7}
            className="flex-1 w-full bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] rounded-lg p-4 text-sm resize-none focus:outline-none focus:border-[#C84B31]"
          />

          <div className="flex items-center justify-between px-3.5 py-2 rounded-md bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#E4DFD5] dark:border-[#282B30] font-mono text-[11px]">
            <div className="flex gap-4">
              <span>WORDS: <strong>{words}</strong></span>
              <span className={fillers >= 3 ? 'text-[#991B1B] dark:text-rose-400' : 'text-[#1F4E3D] dark:text-emerald-400'}>
                FILLERS: <strong>{fillers}</strong>
              </span>
            </div>
            <MicVisualizer active={recording} />
          </div>
          {micStatus && (
            <p className="text-[11px] font-mono text-[#6B6860] dark:text-[#9A968E] px-1">
              {micStatus}
            </p>
          )}

          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="rounded-lg bg-[#F7F5F0] dark:bg-[#0F1012] border border-[#C84B31]/40 p-3.5 text-sm"
              >
                <span className="font-mono text-xs font-semibold text-[#C84B31] dark:text-[#E06D53] mr-2">SCORE {feedback.score}/10</span>
                <span>{feedback.feedback}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-3 pt-1">
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={toggleMic}
              aria-label="Toggle mic"
              className={`relative w-12 h-12 rounded-md flex items-center justify-center border transition-colors ${
                recording
                  ? 'bg-[#C84B31] border-[#C84B31] text-white'
                  : 'bg-[#F7F5F0] dark:bg-[#0F1012] border-[#E4DFD5] dark:border-[#282B30] text-[#141413] dark:text-[#F2EFE9]'
              }`}
            >
              {recording && <span className="absolute inset-0 rounded-md border-2 border-[#C84B31] animate-ping opacity-50" />}
              <Mic className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={handleNext}
              disabled={submitting || finishing}
              className="flex-1 py-3 rounded-md bg-[#141413] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#0F1012] hover:bg-[#C84B31] dark:hover:bg-[#E06D53] dark:hover:text-white disabled:opacity-60 text-sm font-semibold transition-colors"
            >
              {submitting ? 'Loading...' : evaluated ? 'Next Question →' : 'Submit Answer'}
            </motion.button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}