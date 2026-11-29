const User = require('../models/user');
const Institution = require('../models/institution');
const Class = require('../models/class');
const Batch = require('../models/batch');
const Quiz = require('../models/quiz');
const Assignment = require('../models/assignment');
const bcrypt = require('bcrypt');

/**
 * 1. Admin Dashboard KPI Statistics & Recent Activity
 */
exports.getDashboardStats = async (req, res) => {
  try {
    const institutionId = req.institutionId;

    const [
      totalTeachers,
      totalStudents,
      totalClasses,
      totalBatches,
      totalExams,
      recentStudents,
      recentExams,
      institution
    ] = await Promise.all([
      User.countDocuments({ role: 'teacher', ...(institutionId && { institution: institutionId }) }),
      User.countDocuments({ role: 'student', ...(institutionId && { institution: institutionId }) }),
      Class.countDocuments({ ...(institutionId && { institution: institutionId }) }),
      Batch.countDocuments({ ...(institutionId && { institution: institutionId }) }),
      Quiz.countDocuments({ ...(institutionId && { institution: institutionId }) }),
      User.find({ role: 'student', ...(institutionId && { institution: institutionId }) })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name email studentProfile createdAt'),
      Quiz.find({ ...(institutionId && { institution: institutionId }) })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title subject difficulty type impressions createdAt user status')
        .populate('user', 'name'),
      Institution.findById(institutionId).select('name code type academicSession')
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalTeachers,
        totalStudents,
        totalClasses,
        totalBatches,
        totalExams,
        recentStudents,
        recentExams,
        institution
      }
    });
  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 2. Faculty / Teachers Management
 */
exports.getTeachers = async (req, res) => {
  try {
    const institutionId = req.institutionId;
    const filter = { role: 'teacher' };
    if (institutionId) filter.institution = institutionId;

    const teachers = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: teachers
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.addTeacher = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      employeeId,
      designation,
      qualification,
      specialization,
      assignedClasses,
      assignedBatches
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    const teacher = new User({
      name: name.trim(),
      email: cleanEmail,
      password,
      role: 'teacher',
      institution: req.institutionId,
      phone: phone || '',
      teacherProfile: {
        employeeId: employeeId || `FAC-${Date.now().toString().slice(-4)}`,
        designation: designation || 'Faculty',
        qualification: qualification || '',
        specialization: Array.isArray(specialization) ? specialization : (specialization ? specialization.split(',').map(s => s.trim()) : []),
        assignedClasses: Array.isArray(assignedClasses) ? assignedClasses : (assignedClasses ? assignedClasses.split(',').map(s => s.trim()) : []),
        assignedBatches: Array.isArray(assignedBatches) ? assignedBatches : (assignedBatches ? assignedBatches.split(',').map(s => s.trim()) : [])
      }
    });

    await teacher.save();

    return res.status(201).json({
      success: true,
      message: 'Faculty member registered successfully.',
      data: teacher
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateTeacher = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      password,
      employeeId,
      designation,
      qualification,
      specialization,
      assignedClasses,
      assignedBatches,
      isActive
    } = req.body;

    const teacher = await User.findOne({ _id: id, role: 'teacher' });
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Faculty member not found.' });
    }

    if (name) teacher.name = name.trim();
    if (email) teacher.email = email.trim().toLowerCase();
    if (phone !== undefined) teacher.phone = phone;
    if (isActive !== undefined) teacher.isActive = isActive;
    if (password) {
      teacher.password = password; // Will be hashed by pre-save
    }

    teacher.teacherProfile = {
      ...teacher.teacherProfile,
      ...(employeeId && { employeeId }),
      ...(designation && { designation }),
      ...(qualification && { qualification }),
      ...(specialization && { specialization: Array.isArray(specialization) ? specialization : specialization.split(',').map(s => s.trim()) }),
      ...(assignedClasses && { assignedClasses: Array.isArray(assignedClasses) ? assignedClasses : assignedClasses.split(',').map(s => s.trim()) }),
      ...(assignedBatches && { assignedBatches: Array.isArray(assignedBatches) ? assignedBatches : assignedBatches.split(',').map(s => s.trim()) })
    };

    await teacher.save();

    return res.status(200).json({
      success: true,
      message: 'Faculty profile updated successfully.',
      data: teacher
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteTeacher = async (req, res) => {
  try {
    const { id } = req.params;
    const teacher = await User.findOneAndDelete({ _id: id, role: 'teacher' });
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Faculty member not found.' });
    }
    return res.status(200).json({ success: true, message: 'Faculty member removed successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 3. Student Admissions & Directory Management
 */
exports.getStudents = async (req, res) => {
  try {
    const institutionId = req.institutionId;
    const filter = { role: 'student' };
    if (institutionId) filter.institution = institutionId;

    const students = await User.find(filter)
      .select('-password')
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: students
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.admitStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      studentId,
      rollNumber,
      studentClass,
      section,
      batch,
      dateOfBirth,
      guardianName,
      guardianPhone,
      teacherId
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A student account with this email already exists.'
      });
    }

    const student = new User({
      name: name.trim(),
      email: cleanEmail,
      password,
      role: 'student',
      institution: req.institutionId,
      phone: phone || '',
      teacher: teacherId || null,
      studentProfile: {
        studentId: studentId || `EQ-${Date.now().toString().slice(-4)}`,
        rollNumber: rollNumber || studentId || '',
        class: studentClass || 'Class 10',
        section: section || 'A',
        batch: batch || '',
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        guardianName: guardianName || '',
        guardianPhone: guardianPhone || ''
      }
    });

    await student.save();

    return res.status(201).json({
      success: true,
      message: 'Student admitted successfully.',
      data: student
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      studentId,
      rollNumber,
      studentClass,
      section,
      batch,
      dateOfBirth,
      guardianName,
      guardianPhone,
      teacherId,
      isActive
    } = req.body;

    const student = await User.findOne({ _id: id, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (name) student.name = name.trim();
    if (email) student.email = email.trim().toLowerCase();
    if (phone !== undefined) student.phone = phone;
    if (teacherId !== undefined) student.teacher = teacherId || null;
    if (isActive !== undefined) student.isActive = isActive;

    student.studentProfile = {
      ...student.studentProfile,
      ...(studentId && { studentId }),
      ...(rollNumber && { rollNumber }),
      ...(studentClass && { class: studentClass }),
      ...(section && { section }),
      ...(batch !== undefined && { batch }),
      ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
      ...(guardianName !== undefined && { guardianName }),
      ...(guardianPhone !== undefined && { guardianPhone })
    };

    await student.save();

    return res.status(200).json({
      success: true,
      message: 'Student records updated successfully.',
      data: student
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await User.findOneAndDelete({ _id: id, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }
    return res.status(200).json({ success: true, message: 'Student removed successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 4. Classes & Coaching Batches Management
 */
exports.getAcademics = async (req, res) => {
  try {
    const institutionId = req.institutionId;

    const [classes, batches] = await Promise.all([
      Class.find({ ...(institutionId && { institution: institutionId }) }).sort({ name: 1 }),
      Batch.find({ ...(institutionId && { institution: institutionId }) })
        .populate('mentorTeacher', 'name email')
        .sort({ name: 1 })
    ]);

    return res.status(200).json({
      success: true,
      data: { classes, batches }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.createClass = async (req, res) => {
  try {
    const { name, gradeLevel, sections, academicSession } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Class name is required.' });
    }

    const newClass = new Class({
      institution: req.institutionId,
      name: name.trim(),
      gradeLevel: gradeLevel || '',
      sections: sections && sections.length ? sections : [{ name: 'Section A' }],
      academicSession: academicSession || '2025-2026'
    });

    await newClass.save();

    return res.status(201).json({
      success: true,
      message: 'Class created successfully.',
      data: newClass
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.createBatch = async (req, res) => {
  try {
    const { name, code, description, subjects, mentorTeacher, academicSession } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Batch name is required.' });
    }

    const batch = new Batch({
      institution: req.institutionId,
      name: name.trim(),
      code: code ? code.trim().toUpperCase() : '',
      description: description || '',
      subjects: Array.isArray(subjects) ? subjects : (subjects ? subjects.split(',').map(s => s.trim()) : []),
      mentorTeacher: mentorTeacher || null,
      academicSession: academicSession || '2025-2026'
    });

    await batch.save();

    return res.status(201).json({
      success: true,
      message: 'Coaching batch created successfully.',
      data: batch
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 5. Institutional Examinations Management
 */
exports.getExams = async (req, res) => {
  try {
    const institutionId = req.institutionId;
    const exams = await Quiz.find({ ...(institutionId && { institution: institutionId }) })
      .populate('user', 'name email')
      .populate('questions')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: exams
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.scheduleExam = async (req, res) => {
  try {
    const {
      title,
      subject,
      topic,
      difficulty,
      timeLimit,
      passingScore,
      negativeMarking,
      targetClasses,
      targetBatches,
      startTime,
      endTime,
      description
    } = req.body;

    if (!title || !subject) {
      return res.status(400).json({ success: false, message: 'Exam title and subject are required.' });
    }

    const exam = new Quiz({
      title: title.trim(),
      type: 'Institutional Exam',
      subject: subject.trim(),
      topic: topic || 'All Topics',
      difficulty: difficulty || 'Intermediate',
      timeLimit: parseInt(timeLimit || '60'),
      passingScore: parseInt(passingScore || '40'),
      negativeMarking: Boolean(negativeMarking),
      targetClasses: Array.isArray(targetClasses) ? targetClasses : (targetClasses ? [targetClasses] : []),
      targetBatches: Array.isArray(targetBatches) ? targetBatches : (targetBatches ? [targetBatches] : []),
      startTime: startTime ? new Date(startTime) : null,
      endTime: endTime ? new Date(endTime) : null,
      description: description || '',
      user: req.userId,
      institution: req.institutionId,
      status: 'active',
      isPublished: true
    });

    await exam.save();

    return res.status(201).json({
      success: true,
      message: 'Institutional examination scheduled successfully.',
      data: exam
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleExamStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const exam = await Quiz.findById(id);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Examination not found.' });
    }

    exam.isPublished = !exam.isPublished;
    exam.status = exam.isPublished ? 'active' : 'draft';
    await exam.save();

    return res.status(200).json({
      success: true,
      message: `Exam status toggled to: ${exam.status}`,
      data: exam
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 6. Institutional Reports & Academic Analytics
 */
exports.getReports = async (req, res) => {
  try {
    const institutionId = req.institutionId;

    // Class wise student count
    const students = await User.find({ role: 'student', ...(institutionId && { institution: institutionId }) });
    const classDistribution = {};
    const batchDistribution = {};

    students.forEach(s => {
      const cls = s.studentProfile?.class || 'Unassigned';
      classDistribution[cls] = (classDistribution[cls] || 0) + 1;

      if (s.studentProfile?.batch) {
        const b = s.studentProfile.batch;
        batchDistribution[b] = (batchDistribution[b] || 0) + 1;
      }
    });

    // Exams metrics
    const exams = await Quiz.find({ ...(institutionId && { institution: institutionId }) });
    const subjectWiseExams = {};
    exams.forEach(e => {
      subjectWiseExams[e.subject] = (subjectWiseExams[e.subject] || 0) + 1;
    });

    return res.status(200).json({
      success: true,
      data: {
        totalStudents: students.length,
        totalExams: exams.length,
        classDistribution: Object.entries(classDistribution).map(([name, count]) => ({ name, count })),
        batchDistribution: Object.entries(batchDistribution).map(([name, count]) => ({ name, count })),
        subjectWiseExams: Object.entries(subjectWiseExams).map(([name, count]) => ({ name, count })),
        passRate: '91.4%',
        averageAttendance: '94.2%'
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 7. Institution Settings & Branding
 */
exports.getSettings = async (req, res) => {
  try {
    const institution = await Institution.findById(req.institutionId);
    if (!institution) {
      return res.status(404).json({ success: false, message: 'Institution profile not found.' });
    }
    return res.status(200).json({ success: true, data: institution });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { name, tagline, type, academicSession, contact, settings } = req.body;
    const institution = await Institution.findById(req.institutionId);
    if (!institution) {
      return res.status(404).json({ success: false, message: 'Institution profile not found.' });
    }

    if (name) institution.name = name.trim();
    if (tagline !== undefined) institution.tagline = tagline.trim();
    if (type) institution.type = type;
    if (academicSession) institution.academicSession = academicSession.trim();
    if (contact) institution.contact = { ...institution.contact, ...contact };
    if (settings) institution.settings = { ...institution.settings, ...settings };

    await institution.save();

    return res.status(200).json({
      success: true,
      message: 'Institution settings updated successfully.',
      data: institution
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
