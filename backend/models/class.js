const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  classTeacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  roomNumber: { type: String, trim: true }
}, { _id: true });

const classSchema = new mongoose.Schema({
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Class name is required'],
    trim: true
  },
  gradeLevel: {
    type: String,
    trim: true
  },
  sections: [sectionSchema],
  academicSession: {
    type: String,
    default: '2025-2026'
  },
  status: {
    type: String,
    enum: ['active', 'archived'],
    default: 'active'
  }
}, {
  timestamps: true
});

classSchema.index({ institution: 1, name: 1, academicSession: 1 });

const Class = mongoose.model('Class', classSchema);
module.exports = Class;
