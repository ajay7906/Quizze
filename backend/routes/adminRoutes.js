const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');
const requireInstitution = require('../middleware/requireInstitution');
const adminController = require('../controllers/adminController');

// All admin routes require token, admin role, and institution scope
router.use(verifyToken, requireRole('admin'), requireInstitution);

// 1. Dashboard statistics
router.get('/dashboard-stats', adminController.getDashboardStats);

// 2. Faculty / Teachers Management
router.get('/teachers', adminController.getTeachers);
router.post('/teachers', adminController.addTeacher);
router.put('/teachers/:id', adminController.updateTeacher);
router.delete('/teachers/:id', adminController.deleteTeacher);

// 3. Student Admissions & Directory
router.get('/students', adminController.getStudents);
router.post('/students', adminController.admitStudent);
router.put('/students/:id', adminController.updateStudent);
router.delete('/students/:id', adminController.deleteStudent);

// 4. Classes & Coaching Batches
router.get('/academics', adminController.getAcademics);
router.post('/classes', adminController.createClass);
router.post('/batches', adminController.createBatch);

// 5. Institutional Examinations
router.get('/exams', adminController.getExams);
router.post('/exams', adminController.scheduleExam);
router.patch('/exams/:id/toggle', adminController.toggleExamStatus);

// 6. Reports & Analytics
router.get('/reports', adminController.getReports);

// 7. Institution Settings
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

module.exports = router;
