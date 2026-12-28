const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    source: { type: String, default: 'General' },
    answer: { type: String, default: '' },
    score: { type: Number, default: 0 },
    confidence: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
    correctness: { type: Number, default: 0 },
    fillerCount: { type: Number, default: 0 },
    feedback: { type: String, default: '' },
    idealAnswer: { type: String, default: '' }
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, required: true, trim: true },
    experience: { type: String, default: 'Fresher' },
    difficulty: { type: String, enum: ['Fresher', 'Mid-Level', 'Senior'], default: 'Mid-Level' },
    mode: { type: String, enum: ['Technical Interview', 'HR Interview'], default: 'Technical Interview' },
    durationMinutes: { type: Number, default: 5, min: 1, max: 60 },
    resumeMeta: {
      filename: { type: String, default: '' },
      projects: [{ type: String }],
      skills: [{ type: String }],
      experienceSummary: { type: String, default: '' }
    },
    questions: [questionSchema],
    overall: { type: Number, default: 0 },
    confidence: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
    correctness: { type: Number, default: 0 },
    status: { type: String, enum: ['in-progress', 'completed'], default: 'in-progress' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Interview', interviewSchema);
