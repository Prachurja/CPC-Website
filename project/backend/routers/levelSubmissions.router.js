import express from "express";
import requireAuth from "../middleware/guards/requireAuth.middleware.js";
import { resolveSubmissionUploadConfig, applySubmissionUpload, deleteLevelSubmission } from "../controllers/levelSubmissions.controller.js";
import handleMulterUpload from "../middleware/upload/handleMulterUpload.middleware.js";
import cloudinaryUpload from "../middleware/upload/cloudinaryUpload.middleware.js";

const router = express.Router();

router.post(
  "/",
  requireAuth,
  resolveSubmissionUploadConfig,
  handleMulterUpload,
  cloudinaryUpload,
  applySubmissionUpload
);

router.delete("/:submissionRequirementId", requireAuth, deleteLevelSubmission);

export default router;