import express from "express";
import { getUnverifiedAccounts, getUnverifiedHackerranks } from "../controllers/users.controller.js";
import { requireAuth } from "../middleware/guards/requireAuth.js";
import { requireAdmin } from "../middleware/guards/requireAdmin.js";

const router = express.Router();

router.get("/unverified-accounts", requireAuth, requireAdmin, getUnverifiedAccounts);
router.get("/unverified-hackerranks", requireAuth, requireAdmin, getUnverifiedHackerranks);

export default router;