const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  try {
    const header = req.headers["authorization"] || req.headers["Authorization"];
    if (!header) {
      return res.status(401).json({ success: false, message: "Unauthorized access: Token required" });
    }
    const token = header.includes(' ') ? header.split(" ")[1] : header;
    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized access: Bearer token missing" });
    }

    const decoded = jwt.verify(token, process.env.SECRET_CODE);
    
    // Attach user identifiers & institution context
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    req.institutionId = decoded.institutionId || null;
    req.user = {
      id: decoded.userId,
      userId: decoded.userId,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role,
      institutionId: decoded.institutionId || null,
      teacherId: decoded.teacherId || null
    };

    next();
  } catch (error) {
    return res.status(401).json({ success: false, errorMessage: "Invalid or expired session token", message: error.message });
  }
};

module.exports = verifyToken;
