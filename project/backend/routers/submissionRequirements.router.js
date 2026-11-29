import express from "express";
import requireModerator from "../middleware/guards/requireModerator.middleware.js";
import { createSubmissionRequirement, updateSubmissionRequirement } from "../controllers/submissionRequirements.controller.js";

const router = express.Router();

router.post("/:levelId", requireModerator, createSubmissionRequirement);
router.put("/:submissionRequirementId", requireModerator, updateSubmissionRequirement);

export default router;