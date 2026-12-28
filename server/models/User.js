const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    avatar: { type: String, default: '' },
    provider: { type: String, enum: ['local', 'google', 'demo'], default: 'local' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    credits: { type: Number, default: 1000, min: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);