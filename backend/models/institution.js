const mongoose = require('mongoose');

const institutionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Institution name is required'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Institution code is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  type: {
    type: String,
    enum: ['school', 'coaching', 'tuition', 'college', 'institute', 'other'],
    default: 'school'
  },
  tagline: {
    type: String,
    default: 'Excellence in Education'
  },
  logo: {
    type: String,
    default: ''
  },
  academicSession: {
    type: String,
    default: '2025-2026'
  },
  contact: {
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    website: { type: String, trim: true }
  },
  settings: {
    gradingScale: { type: String, default: 'percentage' },
    allowStudentAIPractice: { type: Boolean, default: true },
    allowStudentSelfRegistration: { type: Boolean, default: false },
    defaultPassPercentage: { type: Number, default: 40 }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, {
  timestamps: true
});

institutionSchema.index({ code: 1 });

const Institution = mongoose.model('Institution', institutionSchema);
module.exports = Institution;
