import User from "../../models/user.model.js";
import requireAuth from "./requireAuth.middleware.js";

const requireAdmin = async (req, res, next) => {
  // First check authentication
  requireAuth(req, res, () => {
    // If auth passed, check role
    const userId = req.userId;

    User.findById(userId)
      .then(user => {
        if (!user || user.role !== "admin") {
          return res.status(403).json({ success: false, message: "You need to be a admin to access this route" });
        }
        next();
      })
      .catch(next);
  });
};

export default requireAdmin;