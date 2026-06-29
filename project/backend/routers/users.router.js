import express from "express";
import { getUsersAdmin, updateUsersMembership } from "../controllers/users.controller.js";
import requireAuth from "../middleware/guards/requireAuth.middleware.js";
import requireAdmin from "../middleware/guards/requireAdmin.middleware.js";

const router = express.Router();

router.get("/admin", requireAuth, requireAdmin, getUsersAdmin);
router.patch("/updateUsersMembership", requireAuth, requireAdmin, updateUsersMembership);

export default router;