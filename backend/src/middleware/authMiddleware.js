import jwt from 'jsonwebtoken';

// Verifies the Bearer token on the Authorization header and attaches the
// decoded payload ({ userId, role }) to req.user.
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token missing.' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token.' });
    }
    req.user = decoded; // { userId, role }
    next();
  });
};

// Restricts a route to a set of allowed roles. Must run after authenticateToken.
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Permission denied: insufficient privileges.' });
    }
    next();
  };
};
