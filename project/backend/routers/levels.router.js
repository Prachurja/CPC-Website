import express from "express";
import requireModerator from "../middleware/guards/requireModerator.middleware.js";
import optionalAuth from "../middleware/guards/optionalAuth.middleware.js";
import { createLevel, getLevel, updateLevel, resolveContentUploadConfigs, applyContentUpload } from "../controllers/levels.controller.js";
import handleMulterUpload from "../middleware/upload/handleMulterUpload.middleware.js";
import cloudinaryUpload from "../middleware/upload/cloudinaryUpload.middleware.js";

const router = express.Router();

router.post("/:tutorialId", requireModerator, createLevel);
router.get("/:levelId", optionalAuth, getLevel);
router.put("/:levelId", requireModerator, updateLevel);
router.post("/:levelId/content", requireModerator, resolveContentUploadConfigs, handleMulterUpload, cloudinaryUpload, applyContentUpload);

export default router;