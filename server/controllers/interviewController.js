const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const User = require('../models/User');
const { extractResumeText, parseResumeFields } = require('../services/resumeService');
const { generateInterviewQuestions, evaluateAnswer } = require('../services/aiService');

const CREDITS_PER_MINUTE = 10;

// POST /api/interviews/analyze-resume
async function analyzeResume(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF or TXT resume file.' });
    }
    const rawText = await extractResumeText(req.file);
    const parsed = parseResumeFields(rawText);
    return res.json({
      filename: req.file.originalname,
      ...parsed
    });
  } catch (err) {
    return res.status(500).json({ message: 'Resume parsing failed', error: err.message });
  }
}

// POST /api/interviews/start
async function startInterview(req, res) {
  try {
    const { role, experience, difficulty, mode, durationMinutes, resumeMeta } = req.body;
    const cleanRole = String(role || '').trim().slice(0, 100);
    if (!cleanRole) return res.status(400).json({ message: 'Job role is required' });

    const allowedDiff = ['Fresher', 'Mid-Level', 'Senior'];
    const allowedModes = ['Technical Interview', 'HR Interview'];
    const safeDifficulty = allowedDiff.includes(difficulty) ? difficulty : 'Mid-Level';
    const safeMode = allowedModes.includes(mode) ? mode : 'Technical Interview';
    const safeExperience = String(experience || 'Fresher').trim().slice(0, 50);
    const duration = Math.max(1, Math.min(60, Number(durationMinutes) || 5));
    const sessionCost = duration * CREDITS_PER_MINUTE;

    const safeResumeMeta = resumeMeta && typeof resumeMeta === 'object' ? {
      filename: String(resumeMeta.filename || '').slice(0, 120),
      projects: Array.isArray(resumeMeta.projects) ? resumeMeta.projects.slice(0, 6).map((p) => String(p).slice(0, 100)) : [],
      skills: Array.isArray(resumeMeta.skills) ? resumeMeta.skills.slice(0, 20).map((s) => String(s).slice(0, 50)) : [],
      experienceSummary: String(resumeMeta.experienceSummary || '').slice(0, 400)
    } : {};

    const user = await User.findById(req.user._id);
    if (!user || user.credits < sessionCost) {
      return res.status(402).json({ message: `Insufficient credits (${sessionCost} required). Please top up.` });
    }

    const generated = await generateInterviewQuestions({
      role: cleanRole,
      experience: safeExperience,
      difficulty: safeDifficulty,
      mode: safeMode,
      resumeMeta: safeResumeMeta
    });

    const interview = await Interview.create({
      user: user._id,
      role: cleanRole,
      experience: safeExperience,
      difficulty: safeDifficulty,
      mode: safeMode,
      durationMinutes: duration,
      resumeMeta: safeResumeMeta,
      questions: generated.map((q) => ({ question: q.question, source: q.source }))
    });

    user.credits -= sessionCost;
    await user.save();

    return res.status(201).json({ interview, credits: user.credits, creditCost: sessionCost });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to start interview', error: err.message });
  }
}

// POST /api/interviews/:id/answer
async function submitAnswer(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid interview ID' });
    }
    const { questionIndex, answer } = req.body;
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    if (interview.status === 'completed') {
      return res.status(400).json({ message: 'Interview is already completed' });
    }

    if (!Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex >= interview.questions.length) {
      return res.status(400).json({ message: 'Invalid question index' });
    }
    const q = interview.questions[questionIndex];

    const evaluation = await evaluateAnswer({
      question: q.question,
      answer,
      mode: interview.mode,
      difficulty: interview.difficulty
    });

    q.answer = answer || '';
    q.score = evaluation.score;
    q.confidence = evaluation.confidence;
    q.communication = evaluation.communication;
    q.correctness = evaluation.correctness;
    q.fillerCount = evaluation.fillerCount;
    q.feedback = evaluation.feedback;
    q.idealAnswer = evaluation.idealAnswer;
    await interview.save();

    return res.json({ evaluation, questionIndex });
  } catch (err) {
    return res.status(500).json({ message: 'Evaluation failed', error: err.message });
  }
}

// POST /api/interviews/:id/next-question
async function nextQuestion(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid interview ID' });
    }
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    if (interview.status === 'completed') {
      return res.status(400).json({ message: 'Interview is already completed' });
    }

    const existingQuestions = interview.questions.map((q) => q.question);
    const generated = await generateInterviewQuestions({
      role: interview.role,
      experience: interview.experience,
      difficulty: interview.difficulty,
      mode: interview.mode,
      resumeMeta: interview.resumeMeta || {},
      excludeQuestions: existingQuestions
    });

    const existingTexts = new Set(interview.questions.map((q) => q.question.toLowerCase()));
    const fresh = generated.filter((g) => !existingTexts.has(g.question.toLowerCase()));
    const toAdd = (fresh.length ? fresh : generated).slice(0, 3).map((q) => ({
      question: q.question,
      source: q.source
    }));

    interview.questions.push(...toAdd);
    await interview.save();

    return res.json({ questions: interview.questions });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load next question', error: err.message });
  }
}

// POST /api/interviews/:id/complete
async function completeInterview(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid interview ID' });
    }
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    if (interview.status === 'completed') {
      return res.status(400).json({ message: 'Interview is already completed' });
    }

    const answered = interview.questions.filter((q) => q.feedback || q.answer || q.score > 0);
    if (answered.length > 0) {
      interview.questions = answered;
    } else {
      interview.questions = interview.questions.slice(0, 1);
    }

    const count = interview.questions.length || 1;
    const avg = (key) =>
      Math.round((interview.questions.reduce((acc, q) => acc + (q[key] || 0), 0) / count) * 10) / 10;

    interview.overall = avg('score');
    interview.confidence = avg('confidence');
    interview.communication = avg('communication');
    interview.correctness = avg('correctness');
    interview.status = 'completed';
    await interview.save();

    return res.json({ interview });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to finalize report', error: err.message });
  }
}

// GET /api/interviews/history
async function getHistory(req, res) {
  try {
    const interviews = await Interview.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    return res.json({ interviews });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load history', error: err.message });
  }
}

// GET /api/interviews/:id
async function getReport(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid report ID' });
    }
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: 'Report not found' });
    return res.json({ interview });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch report', error: err.message });
  }
}

// DELETE /api/interviews/:id
async function deleteInterview(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid interview ID' });
    }
    const deleted = await Interview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Interview not found' });
    return res.json({ message: 'Interview deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete interview', error: err.message });
  }
}

module.exports = {
  analyzeResume,
  startInterview,
  submitAnswer,
  nextQuestion,
  completeInterview,
  getHistory,
  getReport,
  deleteInterview
};
