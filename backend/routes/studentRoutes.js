const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');
const User = require('../models/user');
const Assignment = require('../models/assignment');
const studentControllers = require('../controllers/studentControllers');

// All student routes require authentication
router.use(verifyToken);

// Get student's mentor teacher (student role only)
router.get('/teacher', requireRole('student'), async (req, res) => {
  try {
    const student = await User.findById(req.userId).populate('teacher', 'name email');
    
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    if (student.teacher) {
      return res.json({
        success: true,
        data: {
          _id: student.teacher._id,
          name: student.teacher.name,
          email: student.teacher.email
        }
      });
    }

    // Fallback: provide institution's default faculty advisor
    const faculty = await User.findOne({
      role: 'teacher',
      ...(student.institution && { institution: student.institution })
    }).select('name email');

    return res.json({
      success: true,
      data: faculty ? {
        _id: faculty._id,
        name: faculty.name,
        email: faculty.email
      } : {
        _id: 'default-faculty',
        name: 'Academic Faculty Mentor',
        email: 'faculty@eduquest.com'
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Get assigned quizzes/homework for student
router.get('/assignments', requireRole('student'), async (req, res) => {
  try {
    const assignments = await Assignment.find({ student: req.userId })
      .populate('quiz', 'title subject topic difficulty type timeLimit passingScore description status')
      .populate('teacher', 'name email')
      .sort({ assignedAt: -1 });

    return res.json({
      success: true,
      data: assignments || []
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Student Management routes (Teacher & Admin)
router.get('/all', requireRole(['teacher', 'admin']), studentControllers.getStudents);
router.post('/add', requireRole(['teacher', 'admin']), studentControllers.addStudent);
router.get('/getstudent/:id', requireRole(['teacher', 'admin']), studentControllers.getStudent);
router.get('/:id', requireRole(['teacher', 'admin']), studentControllers.getStudent);
router.put('/update/:id', requireRole(['teacher', 'admin']), studentControllers.updateStudent);
router.put('/:id', requireRole(['teacher', 'admin']), studentControllers.updateStudent);
router.delete('/delete/:id', requireRole(['teacher', 'admin']), studentControllers.deleteStudent);
router.delete('/:id', requireRole(['teacher', 'admin']), studentControllers.deleteStudent);

module.exports = router;
