const User = require('../models/user');
const Institution = require('../models/institution');
const Teacher = require('../models/teachers');
const Student = require('../models/students');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

/**
 * Register a new Institution and its initial Administrator account
 */
const registerInstitution = async (req, res) => {
  try {
    const { 
      institutionName, 
      institutionCode, 
      institutionType = 'school',
      adminName, 
      adminEmail, 
      adminPassword,
      phone 
    } = req.body;

    if (!institutionName || !institutionCode || !adminName || !adminEmail || !adminPassword) {
      return res.status(400).json({
        success: false,
        errorMessage: "Institution name, code, administrator name, email, and password are all required."
      });
    }

    const cleanCode = institutionCode.trim().toUpperCase();
    const cleanEmail = adminEmail.trim().toLowerCase();

    // Check if institution code already exists
    const existingInstitution = await Institution.findOne({ code: cleanCode });
    if (existingInstitution) {
      return res.status(409).json({
        success: false,
        errorMessage: `Institution code '${cleanCode}' is already registered.`
      });
    }

    // Check if admin email already exists in User collection
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        errorMessage: `An account with email '${cleanEmail}' already exists.`
      });
    }

    // Create the Institution
    const newInstitution = new Institution({
      name: institutionName.trim(),
      code: cleanCode,
      type: institutionType,
      contact: {
        email: cleanEmail,
        phone: phone || ''
      }
    });
    await newInstitution.save();

    // Create the Admin User
    const newAdmin = new User({
      name: adminName.trim(),
      email: cleanEmail,
      password: adminPassword, // Will be hashed by User pre-save hook
      role: 'admin',
      institution: newInstitution._id,
      phone: phone || ''
    });
    await newAdmin.save();

    // Link back creator
    newInstitution.createdBy = newAdmin._id;
    await newInstitution.save();

    // Sign Token
    const token = jwt.sign(
      {
        userId: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: 'admin',
        institutionId: newInstitution._id
      },
      process.env.SECRET_CODE,
      { expiresIn: '30d' }
    );

    return res.status(201).json({
      success: true,
      message: "Institution and Administrator registered successfully",
      token,
      user: {
        _id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role,
        institution: {
          _id: newInstitution._id,
          name: newInstitution.name,
          code: newInstitution.code,
          type: newInstitution.type
        }
      }
    });
  } catch (error) {
    console.error("Register Institution Error:", error);
    return res.status(500).json({
      success: false,
      errorMessage: "Failed to register institution: " + error.message
    });
  }
};

/**
 * Universal Login: Supports Admin, Teacher, and Student
 */
const loginUser = async (req, res) => {
  try {
    const { email, password, institutionCode } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        errorMessage: "Please provide both email and password."
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. First, search in the unified User model
    let user = await User.findOne({ email: cleanEmail }).populate('institution', 'name code type logo settings');

    // 2. Backward compatibility fallback: check legacy Teacher or Student collection
    if (!user) {
      const legacyTeacher = await Teacher.findOne({ email: cleanEmail });
      if (legacyTeacher) {
        // Find default institution
        let defaultInst = await Institution.findOne({ code: 'EDUQUEST' });
        // Migrate to unified User
        user = await User.create({
          name: legacyTeacher.name,
          email: legacyTeacher.email,
          password: legacyTeacher.password, // already hashed
          role: 'teacher',
          institution: defaultInst ? defaultInst._id : null
        });
        if (defaultInst) {
          user.institution = defaultInst;
        }
      } else {
        const legacyStudent = await Student.findOne({ email: cleanEmail });
        if (legacyStudent) {
          let defaultInst = await Institution.findOne({ code: 'EDUQUEST' });
          user = await User.create({
            name: `${legacyStudent.firstName || ''} ${legacyStudent.lastName || ''}`.trim() || legacyStudent.email,
            email: legacyStudent.email,
            password: legacyStudent.password,
            role: 'student',
            teacher: legacyStudent.teacher,
            institution: defaultInst ? defaultInst._id : null,
            studentProfile: {
              studentId: legacyStudent.studentId,
              class: legacyStudent.class,
              dateOfBirth: legacyStudent.dateOfBirth
            }
          });
          if (defaultInst) {
            user.institution = defaultInst;
          }
        }
      }
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        errorMessage: "No account found with this email address."
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        errorMessage: "Your account has been deactivated. Please contact your institution administrator."
      });
    }

    // Verify Password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        errorMessage: "Invalid email or password."
      });
    }

    // Ensure institution is populated or attached
    let institutionInfo = user.institution;
    if (!institutionInfo) {
      const defaultInst = await Institution.findOne({ code: 'EDUQUEST' });
      if (defaultInst) {
        user.institution = defaultInst._id;
        await user.save();
        institutionInfo = defaultInst;
      }
    }

    // Sign JWT Token
    const token = jwt.sign(
      {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        institutionId: institutionInfo ? (institutionInfo._id || institutionInfo) : null,
        teacherId: user.teacher || null
      },
      process.env.SECRET_CODE,
      { expiresIn: "30d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      role: user.role,
      userId: user._id,
      email: user.email,
      name: user.name,
      institution: institutionInfo ? {
        _id: institutionInfo._id,
        name: institutionInfo.name,
        code: institutionInfo.code,
        type: institutionInfo.type,
        logo: institutionInfo.logo
      } : null,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        studentProfile: user.studentProfile,
        teacherProfile: user.teacherProfile
      }
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({
      success: false,
      errorMessage: "Login process failed: " + error.message
    });
  }
};

/**
 * Get profile of current logged-in user with institution details
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select('-password')
      .populate('institution', 'name code type logo settings academicSession contact')
      .populate('teacher', 'name email');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found."
      });
    }

    return res.json({
      success: true,
      data: user
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user profile: " + error.message
    });
  }
};

/**
 * Legacy Teacher Registration (backward compatibility)
 */
const registerUser = async (req, res) => {
  try {
    const { name, password, email, confirmPassword, institutionCode } = req.body;

    if (!name || !password || !email || !confirmPassword) {
      return res.status(400).json({
        errorMessage: "Complete all fields",
        success: false
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, errorMessage: 'Passwords do not match' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ success: false, errorMessage: "An account with this email already exists" });
    }

    let institution = null;
    if (institutionCode) {
      institution = await Institution.findOne({ code: institutionCode.trim().toUpperCase() });
    }
    if (!institution) {
      institution = await Institution.findOne({ code: 'EDUQUEST' });
    }

    const user = new User({
      name: name.trim(),
      email: cleanEmail,
      password: password,
      role: 'teacher',
      institution: institution ? institution._id : null
    });

    await user.save();

    // Also insert into legacy Teacher model if needed for backward compatibility
    try {
      await Teacher.create({
        name: user.name,
        email: user.email,
        password: user.password
      });
    } catch (_) {}

    const token = jwt.sign(
      {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: 'teacher',
        institutionId: institution ? institution._id : null
      },
      process.env.SECRET_CODE,
      { expiresIn: "30d" }
    );

    return res.json({
      success: true,
      message: "Teacher registered successfully",
      token,
      name: user.name,
      role: 'teacher',
      userId: user._id
    });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ success: false, errorMessage: "Registration failed: " + error.message });
  }
};

/**
 * Add Student (By Teacher or Admin)
 */
const addStudent = async (req, res) => {
  try {
    const { name, email, password, studentClass, rollNumber, phone } = req.body;
    const teacherId = req.userId;
    const institutionId = req.institutionId;

    if (!name || !email || !password) {
      return res.status(400).json({
        errorMessage: "Name, email and password are required",
        success: false
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const exists = await User.findOne({ email: cleanEmail });
    if (exists) {
      return res.status(409).json({ success: false, errorMessage: "Student with this email already exists" });
    }

    const student = new User({
      name: name.trim(),
      email: cleanEmail,
      password: password,
      role: 'student',
      teacher: teacherId,
      institution: institutionId,
      phone: phone || '',
      studentProfile: {
        class: studentClass || '',
        rollNumber: rollNumber || '',
        studentId: rollNumber || `STD-${Date.now().toString().slice(-4)}`
      }
    });

    await student.save();

    return res.json({
      success: true,
      message: "Student added successfully",
      studentId: student._id,
      data: {
        _id: student._id,
        name: student.name,
        email: student.email,
        class: student.studentProfile?.class
      }
    });
  } catch (error) {
    console.error("Add Student Error:", error);
    return res.status(500).json({ success: false, errorMessage: error.message });
  }
};

module.exports = {
  registerInstitution,
  loginUser,
  getMe,
  registerUser,
  addStudent
};
