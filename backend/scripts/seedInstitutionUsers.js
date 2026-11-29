const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');

dotenv.config();

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}

const Institution = require('../models/institution');
const User = require('../models/user');
const Class = require('../models/class');
const Batch = require('../models/batch');

const seedUsersAndAcademics = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Connected to MongoDB successfully.');

    // 1. Ensure Institution
    let institution = await Institution.findOne({ code: 'EDUQUEST' });
    if (!institution) {
      institution = await Institution.create({
        name: 'EduQuest Global Academy',
        code: 'EDUQUEST',
        type: 'school',
        tagline: 'Empowering Next-Gen Leaders & Achievers',
        academicSession: '2025-2026',
        contact: {
          email: 'contact@eduquest.com',
          phone: '+1 (555) 019-2834',
          address: '100 Education Blvd, Academic City'
        },
        settings: {
          gradingScale: 'percentage',
          allowStudentAIPractice: true,
          allowStudentSelfRegistration: true,
          defaultPassPercentage: 40
        }
      });
      console.log('Created Institution: EduQuest Global Academy (EDUQUEST)');
    } else {
      console.log('Found existing Institution: EduQuest Global Academy (EDUQUEST)');
    }

    const instId = institution._id;

    // 2. Seed Classes
    let class10 = await Class.findOne({ institution: instId, name: 'Class 10' });
    if (!class10) {
      class10 = await Class.create({
        institution: instId,
        name: 'Class 10',
        gradeLevel: '10th Grade / Secondary',
        academicSession: '2025-2026',
        sections: [
          { name: 'Section A', roomNumber: 'Room 201' },
          { name: 'Section B', roomNumber: 'Room 202' }
        ]
      });
      console.log('Created Class: Class 10 (Sections A & B)');
    }

    let class12 = await Class.findOne({ institution: instId, name: 'Class 12' });
    if (!class12) {
      class12 = await Class.create({
        institution: instId,
        name: 'Class 12',
        gradeLevel: '12th Grade / Senior Secondary',
        academicSession: '2025-2026',
        sections: [
          { name: 'Science A', roomNumber: 'Lab Block 301' },
          { name: 'Commerce A', roomNumber: 'Room 305' }
        ]
      });
      console.log('Created Class: Class 12 (Science A & Commerce A)');
    }

    // 3. Seed Coaching Batches
    let jeeBatch = await Batch.findOne({ institution: instId, name: 'JEE 2026 Advanced Focus' });
    if (!jeeBatch) {
      jeeBatch = await Batch.create({
        institution: instId,
        name: 'JEE 2026 Advanced Focus',
        code: 'JEE-2026',
        description: 'Intensive engineering test prep batch for JEE Main & Advanced',
        subjects: ['Mathematics', 'Physics', 'Chemistry'],
        academicSession: '2025-2026'
      });
      console.log('Created Batch: JEE 2026 Advanced Focus');
    }

    let neetBatch = await Batch.findOne({ institution: instId, name: 'NEET 2026 Achievers' });
    if (!neetBatch) {
      neetBatch = await Batch.create({
        institution: instId,
        name: 'NEET 2026 Achievers',
        code: 'NEET-2026',
        description: 'Comprehensive medical entrance prep batch for NEET UG',
        subjects: ['Biology', 'Physics', 'Chemistry'],
        academicSession: '2025-2026'
      });
      console.log('Created Batch: NEET 2026 Achievers');
    }

    // Helper: upsert User using pre-save hook for password hashing
    const upsertUser = async ({ name, email, password, role, phone, teacherProfile, studentProfile, teacherRef }) => {
      let existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        existing.name = name;
        existing.role = role;
        existing.institution = instId;
        existing.phone = phone || existing.phone;
        if (teacherProfile) existing.teacherProfile = teacherProfile;
        if (studentProfile) existing.studentProfile = studentProfile;
        if (teacherRef) existing.teacher = teacherRef;
        // update password if desired
        existing.password = password;
        await existing.save();
        return existing;
      }

      const user = new User({
        name,
        email: email.toLowerCase(),
        password,
        role,
        institution: instId,
        phone,
        teacherProfile,
        studentProfile,
        teacher: teacherRef
      });
      await user.save();
      return user;
    };

    console.log('\n--- Seeding Institution Administrators ---');
    const admin1 = await upsertUser({
      name: 'Dr. Robert Vance (Principal)',
      email: 'admin@eduquest.com',
      password: 'adminpassword123',
      role: 'admin',
      phone: '+1 555-010-0001'
    });
    console.log(`✓ Admin 1: ${admin1.name} (${admin1.email})`);

    const admin2 = await upsertUser({
      name: 'Sunita Rao (Vice Principal & Academic Head)',
      email: 'head@eduquest.com',
      password: 'headpassword123',
      role: 'admin',
      phone: '+1 555-010-0002'
    });
    console.log(`✓ Admin 2: ${admin2.name} (${admin2.email})`);

    console.log('\n--- Seeding Teachers / Faculty ---');
    const teacherMath = await upsertUser({
      name: 'Prof. Alan Turing',
      email: 'math.teacher@eduquest.com',
      password: 'teacherpassword123',
      role: 'teacher',
      phone: '+1 555-020-0001',
      teacherProfile: {
        employeeId: 'FAC-MATH-01',
        designation: 'Head of Department - Mathematics',
        qualification: 'Ph.D. in Applied Mathematics',
        specialization: ['Algebra', 'Calculus', 'Trigonometry', 'Coordinate Geometry'],
        assignedClasses: ['Class 10A', 'Class 12A Science'],
        assignedBatches: ['JEE 2026 Advanced Focus']
      }
    });
    console.log(`✓ Math Faculty: ${teacherMath.name} (${teacherMath.email})`);

    const teacherPhysics = await upsertUser({
      name: 'Dr. Marie Curie',
      email: 'physics.teacher@eduquest.com',
      password: 'teacherpassword123',
      role: 'teacher',
      phone: '+1 555-020-0002',
      teacherProfile: {
        employeeId: 'FAC-PHY-02',
        designation: 'Senior Professor of Physics',
        qualification: 'Ph.D. in Physics & Quantum Mechanics',
        specialization: ['Mechanics', 'Electrodynamics', 'Modern Physics', 'Optics'],
        assignedClasses: ['Class 10A', 'Class 12A Science'],
        assignedBatches: ['JEE 2026 Advanced Focus', 'NEET 2026 Achievers']
      }
    });
    console.log(`✓ Physics Faculty: ${teacherPhysics.name} (${teacherPhysics.email})`);

    const teacherBio = await upsertUser({
      name: 'Dr. Rosalind Franklin',
      email: 'biology.teacher@eduquest.com',
      password: 'teacherpassword123',
      role: 'teacher',
      phone: '+1 555-020-0003',
      teacherProfile: {
        employeeId: 'FAC-BIO-03',
        designation: 'Senior Biology & Medical Prep Faculty',
        qualification: 'M.D. / M.Sc. in Molecular Biology',
        specialization: ['Genetics', 'Human Physiology', 'Ecology', 'Cell Biology'],
        assignedClasses: ['Class 10B', 'Class 12A Science'],
        assignedBatches: ['NEET 2026 Achievers']
      }
    });
    console.log(`✓ Biology Faculty: ${teacherBio.name} (${teacherBio.email})`);

    const teacherCS = await upsertUser({
      name: 'Prof. Grace Hopper',
      email: 'cs.teacher@eduquest.com',
      password: 'teacherpassword123',
      role: 'teacher',
      phone: '+1 555-020-0004',
      teacherProfile: {
        employeeId: 'FAC-CS-04',
        designation: 'Computer Science Faculty & AI Lead',
        qualification: 'M.Tech in Computer Science & Engineering',
        specialization: ['Data Structures', 'Python', 'Web Architecture', 'Algorithms'],
        assignedClasses: ['Class 10A', 'Class 12A Science'],
        assignedBatches: []
      }
    });
    console.log(`✓ CS Faculty: ${teacherCS.name} (${teacherCS.email})`);

    console.log('\n--- Seeding Enrolled Students ---');
    const studentsData = [
      {
        name: 'Aarav Sharma',
        email: 'aarav.sharma@student.eduquest.com',
        password: 'studentpassword123',
        phone: '+1 555-030-0001',
        teacherRef: teacherMath._id,
        profile: {
          studentId: 'EQ-2025-1001',
          rollNumber: '10A01',
          class: 'Class 10',
          classRef: class10._id,
          section: 'Section A',
          batch: 'JEE 2026 Advanced Focus',
          batchRef: jeeBatch._id,
          dateOfBirth: new Date('2009-04-12'),
          guardianName: 'Rajesh Sharma',
          guardianPhone: '+1 555-040-0001'
        }
      },
      {
        name: 'Diya Patel',
        email: 'diya.patel@student.eduquest.com',
        password: 'studentpassword123',
        phone: '+1 555-030-0002',
        teacherRef: teacherBio._id,
        profile: {
          studentId: 'EQ-2025-1205',
          rollNumber: '12A05',
          class: 'Class 12',
          classRef: class12._id,
          section: 'Science A',
          batch: 'NEET 2026 Achievers',
          batchRef: neetBatch._id,
          dateOfBirth: new Date('2007-08-25'),
          guardianName: 'Manoj Patel',
          guardianPhone: '+1 555-040-0002'
        }
      },
      {
        name: 'Rohan Verma',
        email: 'rohan.verma@student.eduquest.com',
        password: 'studentpassword123',
        phone: '+1 555-030-0003',
        teacherRef: teacherMath._id,
        profile: {
          studentId: 'EQ-2025-1014',
          rollNumber: '10A14',
          class: 'Class 10',
          classRef: class10._id,
          section: 'Section A',
          batch: 'JEE 2026 Advanced Focus',
          batchRef: jeeBatch._id,
          dateOfBirth: new Date('2009-11-03'),
          guardianName: 'Sanjay Verma',
          guardianPhone: '+1 555-040-0003'
        }
      },
      {
        name: 'Ananya Sen',
        email: 'ananya.sen@student.eduquest.com',
        password: 'studentpassword123',
        phone: '+1 555-030-0004',
        teacherRef: teacherBio._id,
        profile: {
          studentId: 'EQ-2025-1218',
          rollNumber: '12A18',
          class: 'Class 12',
          classRef: class12._id,
          section: 'Science A',
          batch: 'NEET 2026 Achievers',
          batchRef: neetBatch._id,
          dateOfBirth: new Date('2007-01-19'),
          guardianName: 'Debashis Sen',
          guardianPhone: '+1 555-040-0004'
        }
      },
      {
        name: 'Kabir Mehta',
        email: 'kabir.mehta@student.eduquest.com',
        password: 'studentpassword123',
        phone: '+1 555-030-0005',
        teacherRef: teacherCS._id,
        profile: {
          studentId: 'EQ-2025-1022',
          rollNumber: '10A22',
          class: 'Class 10',
          classRef: class10._id,
          section: 'Section A',
          batch: 'Foundation Batch',
          dateOfBirth: new Date('2009-06-30'),
          guardianName: 'Vikram Mehta',
          guardianPhone: '+1 555-040-0005'
        }
      }
    ];

    for (const s of studentsData) {
      const student = await upsertUser({
        name: s.name,
        email: s.email,
        password: s.password,
        role: 'student',
        phone: s.phone,
        teacherRef: s.teacherRef,
        studentProfile: s.profile
      });
      console.log(`✓ Student: ${student.name} (${student.email}) - Roll: ${s.profile.rollNumber} - Class: ${s.profile.class}`);
    }

    console.log('\n======================================================');
    console.log('🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('======================================================\n');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
};

seedUsersAndAcademics();
