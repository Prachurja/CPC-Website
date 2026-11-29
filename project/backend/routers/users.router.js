import express from "express";
import { getUsersMembership, updateUsersMembership, getClubLeaderboard } from "../controllers/users.controller.js";
import requireAdmin from "../middleware/guards/requireAdmin.middleware.js";
import optionalAuth from "../middleware/guards/optionalAuth.middleware.js";

const router = express.Router();

router.get("/membership", requireAdmin, getUsersMembership);
router.patch("/membership", requireAdmin, updateUsersMembership);
router.get("/club-leaderboard", optionalAuth, getClubLeaderboard);

export default router;