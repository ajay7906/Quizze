const Institution = require('../models/institution');
const User = require('../models/user');
const Quiz = require('../models/quiz');
const Assignment = require('../models/assignment');

/**
 * Ensures a default institution exists and backfills existing legacy records
 * to maintain 100% backward compatibility.
 */
async function ensureDefaultInstitution() {
  try {
    let defaultInst = await Institution.findOne({ code: 'EDUQUEST' });
    if (!defaultInst) {
      defaultInst = await Institution.create({
        name: 'EduQuest Global Academy',
        code: 'EDUQUEST',
        type: 'school',
        tagline: 'Empowering Next-Gen Learners',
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
      console.log('✓ Initialized default institution: EduQuest Global Academy (EDUQUEST)');
    }

    // 1. Backfill legacy users lacking an institution
    const usersWithoutInst = await User.find({ institution: { $exists: false } });
    if (usersWithoutInst.length > 0) {
      await User.updateMany(
        { institution: { $exists: false } },
        { $set: { institution: defaultInst._id } }
      );
      console.log(`✓ Backfilled ${usersWithoutInst.length} users with default institution.`);
    }

    // 2. Ensure an Admin account exists for the default institution
    const adminExists = await User.findOne({ role: 'admin', institution: defaultInst._id });
    if (!adminExists) {
      const adminUser = new User({
        name: 'Institution Administrator',
        email: 'admin@eduquest.com',
        password: 'adminpassword123',
        role: 'admin',
        institution: defaultInst._id,
        phone: '+1 555-019-ADMIN'
      });
      await adminUser.save();
      console.log('✓ Created default admin: admin@eduquest.com / adminpassword123');
    }

    // 3. Backfill quizzes lacking institution
    const quizzesWithoutInst = await Quiz.countDocuments({ institution: { $exists: false } });
    if (quizzesWithoutInst > 0) {
      await Quiz.updateMany(
        { institution: { $exists: false } },
        { $set: { institution: defaultInst._id } }
      );
      console.log(`✓ Backfilled ${quizzesWithoutInst} quizzes with default institution.`);
    }

    // 4. Backfill assignments lacking institution
    const assignmentsWithoutInst = await Assignment.countDocuments({ institution: { $exists: false } });
    if (assignmentsWithoutInst > 0) {
      await Assignment.updateMany(
        { institution: { $exists: false } },
        { $set: { institution: defaultInst._id } }
      );
      console.log(`✓ Backfilled ${assignmentsWithoutInst} assignments with default institution.`);
    }

    return defaultInst;
  } catch (error) {
    console.error('Error during default institution initialization:', error.message);
    return null;
  }
}

module.exports = { ensureDefaultInstitution };
