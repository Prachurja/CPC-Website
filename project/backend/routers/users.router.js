import express from "express";
import { getUsersMembership, updateUsersMembership, getClubLeaderboard } from "../controllers/users.controller.js";
import requireAuth from "../middleware/guards/requireAuth.middleware.js";
import requireAdmin from "../middleware/guards/requireAdmin.middleware.js";

const router = express.Router();

router.get("/membership", requireAuth, requireAdmin, getUsersMembership);
router.patch("/membership", requireAuth, requireAdmin, updateUsersMembership);
router.get("/club-leaderboard", getClubLeaderboard);

export default router;