module.exports = function requireRole(...allowedRoles) {
  // Support both requireRole('admin', 'teacher') and requireRole(['admin', 'teacher'])
  const flattenedRoles = allowedRoles.flat();

  return function (req, res, next) {
    try {
      const userRole = req.userRole || (req.user && req.user.role);

      if (!userRole) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: User role could not be verified'
        });
      }

      if (!flattenedRoles.includes(userRole)) {
        return res.status(403).json({
          success: false,
          message: `Access denied: Action requires role [${flattenedRoles.join(', ')}]. Current role: ${userRole}`
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Authorization check failed: ' + error.message
      });
    }
  };
};
