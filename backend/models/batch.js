const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Batch name is required'],
    trim: true
  },
  code: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  mentorTeacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  subjects: [{
    type: String,
    trim: true
  }],
  academicSession: {
    type: String,
    default: '2025-2026'
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'archived'],
    default: 'active'
  }
}, {
  timestamps: true
});

batchSchema.index({ institution: 1, name: 1 });

const Batch = mongoose.model('Batch', batchSchema);
module.exports = Batch;
