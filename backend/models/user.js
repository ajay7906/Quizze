const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Name is required'],
    trim: true 
  },
  email: { 
    type: String, 
    required: [true, 'Email is required'], 
    lowercase: true,
    trim: true
  },
  password: { 
    type: String, 
    required: [true, 'Password is required'] 
  },
  role: { 
    type: String, 
    enum: ['admin', 'teacher', 'student'], 
    default: 'student',
    index: true
  },
  institution: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Institution',
    index: true 
  },
  phone: { 
    type: String, 
    trim: true 
  },
  avatar: { 
    type: String, 
    default: '' 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  // Backward compatibility with legacy student -> teacher reference
  teacher: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  // Student-specific profile details
  studentProfile: {
    studentId: { type: String, trim: true },
    rollNumber: { type: String, trim: true },
    class: { type: String, trim: true },
    classRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
    section: { type: String, trim: true },
    batch: { type: String, trim: true },
    batchRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    dateOfBirth: { type: Date },
    guardianName: { type: String, trim: true },
    guardianPhone: { type: String, trim: true }
  },
  // Teacher-specific profile details
  teacherProfile: {
    employeeId: { type: String, trim: true },
    designation: { type: String, default: 'Faculty' },
    qualification: { type: String, trim: true },
    specialization: [{ type: String, trim: true }],
    assignedClasses: [{ type: String, trim: true }],
    assignedBatches: [{ type: String, trim: true }]
  }
}, { 
  timestamps: true 
});

// Index email and institution for fast tenant-scoped lookups
userSchema.index({ email: 1, institution: 1 });
userSchema.index({ role: 1, institution: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
