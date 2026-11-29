const express = require('express');
const authControllers = require('../controllers/authControllers');
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');

const router = express.Router();

// Public auth endpoints
router.post('/register', authControllers.registerUser);
router.post('/login', authControllers.loginUser);
router.post('/register-institution', authControllers.registerInstitution);

// Protected endpoints
router.get('/me', verifyToken, authControllers.getMe);
router.post('/add-student', verifyToken, requireRole('teacher', 'admin'), authControllers.addStudent);

module.exports = router;
