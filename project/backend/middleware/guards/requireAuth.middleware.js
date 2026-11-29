import jwt from "jsonwebtoken";

const requireAuth = (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ success: false, message: "You need to be logged in to access this route" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
  } catch {
    return res.status(401).json({ success: false, message: "You need to be logged in to access this route" });
  }

  next();
};

export default requireAuth;