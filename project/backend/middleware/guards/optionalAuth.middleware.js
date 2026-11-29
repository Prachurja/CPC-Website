import jwt from "jsonwebtoken";

const optionalAuth = (req, res, next) => {
  const token = req.cookies?.token;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.userId = decoded.userId;
    } catch {
      // Invalid token, continue without userId
    }
  }

  next();
};

export default optionalAuth;