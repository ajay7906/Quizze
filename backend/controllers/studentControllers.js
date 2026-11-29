const User = require('../models/user');
const Student = require('../models/students');
const { generateRandomPassword } = require('../utils/helpers');
const emailQueue = require('../utils/emailQueue');

/**
 * Format student record for consistent API responses across legacy and modern components
 */
const formatStudent = (s) => {
  const parts = (s.name || '').trim().split(' ');
  const firstName = parts[0] || s.name || 'Student';
  const lastName = parts.slice(1).join(' ') || '';
  return {
    _id: s._id,
    id: s._id,
    name: s.name,
    firstName,
    lastName,
    email: s.email,
    phone: s.phone || '',
    studentId: s.studentProfile?.studentId || s.studentProfile?.rollNumber || `EQ-${s._id.toString().slice(-4).toUpperCase()}`,
    class: s.studentProfile?.class || 'Class 10',
    section: s.studentProfile?.section || 'A',
    batch: s.studentProfile?.batch || '',
    dateOfBirth: s.studentProfile?.dateOfBirth || new Date('2008-01-01'),
    teacher: s.teacher ? {
      _id: s.teacher._id || s.teacher,
      name: s.teacher.name || 'Faculty Mentor',
      email: s.teacher.email || ''
    } : null,
    createdAt: s.createdAt
  };
};

// Add a new student
exports.addStudent = async (req, res) => {
  try {
    const { firstName, lastName, name: fullName, email, studentId, class: studentClass, dateOfBirth, password: providedPassword, batch } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Student email is required.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const displayName = fullName ? fullName.trim() : `${firstName || ''} ${lastName || ''}`.trim() || 'New Student';

    // Check if student already exists
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A user account with this email already exists.'
      });
    }

    const password = providedPassword || generateRandomPassword(8);

    const student = new User({
      name: displayName,
      email: cleanEmail,
      password,
      role: 'student',
      institution: req.institutionId || req.user?.institutionId,
      teacher: req.userId,
      studentProfile: {
        studentId: studentId || `EQ-${Date.now().toString().slice(-4)}`,
        rollNumber: studentId || '',
        class: studentClass || 'Class 10',
        section: 'A',
        batch: batch || '',
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null
      }
    });

    await student.save();

    // Enqueue welcome credentials email (safe fallback mode)
    emailQueue.addToQueue({
      to: cleanEmail,
      studentName: displayName,
      email: cleanEmail,
      password
    });

    return res.status(201).json({
      success: true,
      message: 'Student admitted and registered successfully.',
      data: formatStudent(student)
    });
  } catch (error) {
    console.error('Error adding student:', error);
    return res.status(500).json({
      success: false,
      message: `Failed to add student: ${error.message}`
    });
  }
};

// Get all students for teacher or institution admin
exports.getStudents = async (req, res) => {
  try {
    const filter = { role: 'student' };

    // If teacher, show their assigned students or institution's students
    if (req.userRole === 'teacher' && req.userId) {
      filter.$or = [
        { teacher: req.userId },
        ...(req.institutionId ? [{ institution: req.institutionId }] : [])
      ];
    } else if (req.institutionId) {
      filter.institution = req.institutionId;
    }

    const students = await User.find(filter)
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    const formatted = students.map(formatStudent);

    return res.status(200).json({
      success: true,
      data: formatted
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    return res.status(500).json({
      success: false,
      message: `Internal server error: ${error.message}`
    });
  }
};

// Get a single student
exports.getStudent = async (req, res) => {
  try {
    const student = await User.findOne({
      _id: req.params.id,
      role: 'student'
    }).populate('teacher', 'name email');
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: formatStudent(student)
    });
  } catch (error) {
    console.error('Error fetching student:', error);
    return res.status(500).json({
      success: false,
      message: `Internal server error: ${error.message}`
    });
  }
};

// Update a student
exports.updateStudent = async (req, res) => {
  try {
    const { firstName, lastName, name: fullName, email, studentId, class: studentClass, dateOfBirth, batch, phone } = req.body;
    
    const student = await User.findOne({
      _id: req.params.id,
      role: 'student'
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.'
      });
    }

    if (fullName) student.name = fullName.trim();
    else if (firstName || lastName) student.name = `${firstName || ''} ${lastName || ''}`.trim();
    if (email) student.email = email.trim().toLowerCase();
    if (phone) student.phone = phone.trim();

    student.studentProfile = {
      ...student.studentProfile,
      ...(studentId && { studentId, rollNumber: studentId }),
      ...(studentClass && { class: studentClass }),
      ...(batch && { batch }),
      ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) })
    };

    await student.save();
    
    return res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: formatStudent(student)
    });
  } catch (error) {
    console.error('Error updating student:', error);
    return res.status(500).json({
      success: false,
      message: `Failed to update student: ${error.message}`
    });
  }
};

// Delete a student
exports.deleteStudent = async (req, res) => {
  try {
    const student = await User.findOneAndDelete({
      _id: req.params.id,
      role: 'student'
    });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.'
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Student removed successfully.'
    });
  } catch (error) {
    console.error('Error deleting student:', error);
    return res.status(500).json({
      success: false,
      message: `Failed to delete student: ${error.message}`
    });
  }
};
