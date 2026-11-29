const User = require('../models/user');
const Institution = require('../models/institution');

module.exports = async function requireInstitution(req, res, next) {
  try {
    if (req.institutionId) {
      return next();
    }

    // Attempt lookup from User model if token lacked institutionId
    if (req.userId) {
      const user = await User.findById(req.userId).select('institution');
      if (user && user.institution) {
        req.institutionId = user.institution;
        if (req.user) req.user.institutionId = user.institution;
        return next();
      }
    }

    // Fallback: attach default institution if exists
    const defaultInst = await Institution.findOne({ code: 'EDUQUEST' });
    if (defaultInst) {
      req.institutionId = defaultInst._id;
      if (req.user) req.user.institutionId = defaultInst._id;
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Access denied: User is not linked to any registered institution.'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Institution verification error: ' + error.message
    });
  }
};
