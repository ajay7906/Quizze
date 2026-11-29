const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  institution: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Institution',
    index: true 
  },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  assignedAt: { type: Date, default: Date.now },
  dueDate: { type: Date },
  status: { 
    type: String, 
    enum: ['assigned', 'in_progress', 'completed', 'overdue', 'evaluated'], 
    default: 'assigned' 
  },
  completedAt: { type: Date },
  score: { type: Number },
  totalMarks: { type: Number },
  timeTaken: { type: Number }, // in minutes
  answers: [{
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    selectedOption: { type: String },
    descriptiveAnswer: { type: String },
    isCorrect: { type: Boolean },
    marksAwarded: { type: Number },
    timeSpent: { type: Number } // in seconds
  }],
  feedback: { type: String },
  pdfUrl: { type: String }
}, { timestamps: true });

assignmentSchema.index({ student: 1, status: 1 });
assignmentSchema.index({ teacher: 1, status: 1 });
assignmentSchema.index({ institution: 1 });

const Assignment = mongoose.model('Assignment', assignmentSchema);
module.exports = Assignment;
