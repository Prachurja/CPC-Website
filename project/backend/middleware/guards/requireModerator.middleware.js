import User from "../../models/user.model.js";

const requireModerator = async (req, res, next) => {
  try {
    if (!req.userId) console.error("requireModerator: req.userId is undefined — did you forget requireAuth?");
    const user = await User.findById(req.userId);
    if (req.userId && !user) console.error(`requireModerator: No user found for userId ${req.userId} — account may have been deleted.`);

    if (!user) {
      return res.status(404).json({ success: false, message: "The user was not found" });
    }

    if (user.role !== "moderator" && user.role !== "admin") {
      return res.status(403).json({ success: false, message: "You need to be a moderator or a admin to access this route" });
    }

    next();
  } catch (err) {
    next(err);
  }
};

export default requireModerator;