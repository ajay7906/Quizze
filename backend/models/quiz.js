const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: { 
    type: String, 
    required: true, 
    enum: ['Q&A', 'Poll Type', 'Practice Exam', 'AI Generated', 'Institutional Exam'],
    default: 'Q&A'
  },
  institution: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Institution', 
    index: true 
  },
  subject: { type: String, required: true, trim: true },
  topic: { type: String, trim: true },
  difficulty: { 
    type: String, 
    required: true, 
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
    default: 'Beginner'
  },
  grade: { type: String, trim: true },
  targetClasses: [{ type: String, trim: true }],
  targetBatches: [{ type: String, trim: true }],
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  impressions: { type: Number, default: 0 },
  isPublic: { type: Boolean, default: false },
  isAIGenerated: { type: Boolean, default: false },
  timeLimit: { type: Number, default: 0 }, // in minutes (0 = no limit)
  passingScore: { type: Number, default: 40 }, // percentage
  negativeMarking: { type: Boolean, default: false },
  negativeMarkValue: { type: Number, default: 0.25 },
  tags: [{ type: String, trim: true }],
  description: { type: String, trim: true },
  likes: { type: Number, default: 0 },
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  shares: { type: Number, default: 0 },
  shareHistory: [{
    platform: String,
    sharedAt: { type: Date, default: Date.now },
    sharedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  // Examination Scheduling
  startTime: { type: Date },
  endTime: { type: Date },
  isPublished: { type: Boolean, default: true },
  resultsPublished: { type: Boolean, default: true },
  // Analytics
  totalAttempts: { type: Number, default: 0 },
  averageScore: { type: Number, default: 0 },
  completionRate: { type: Number, default: 0 },
  status: { type: String, default: 'active' } // 'draft', 'scheduled', 'active', 'completed'
}, { timestamps: true });

quizSchema.index({ likes: -1 });
quizSchema.index({ institution: 1, createdAt: -1 });
quizSchema.index({ user: 1 });

const Quiz = mongoose.model('Quiz', quizSchema);
module.exports = Quiz;
