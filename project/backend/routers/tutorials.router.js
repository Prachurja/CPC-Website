import express from "express";

import requireAuth from "../middleware/guards/requireAuth.middleware.js";
import requireModerator from "../middleware/guards/requireModerator.middleware.js";
import requireAdmin from "../middleware/guards/requireAdmin.middleware.js";
import optionalAuth from "../middleware/guards/optionalAuth.middleware.js";

import { createTutorial, getTutorials, getTutorial, updateTutorialView, updateTutorial } from "../controllers/tutorials.controller.js";

import handleMulterUpload from "../middleware/upload/handleMulterUpload.middleware.js";
import cloudinaryUpload from "../middleware/upload/cloudinaryUpload.middleware.js";
import applyImageMode from "../middleware/upload/custom/applyImageMode.middleware.js";
import Tag from "../models/tag.model.js";

const router = express.Router();

router.get("/", optionalAuth, getTutorials);

router.get("/:tutorialId", optionalAuth, getTutorial);

const populateThumbnailFileType = async (req, res, next) => {
  const imageFileType = await Tag.findOne({ systemName: "image", __t: "FileType" });
  req.multerUploadConfigs = [
    {
      fieldName: "thumbnail",
      cloudinaryResourceType: "image",
      resolveFileType: () => imageFileType,
    },
  ];
  next();
};

router.post(
  "/",
  requireModerator,
  populateThumbnailFileType,
  handleMulterUpload,
  applyImageMode,
  cloudinaryUpload,
  createTutorial
);

router.post("/:tutorialId/view", requireAuth, updateTutorialView)

// PUT /:tutorialId - update name/description/visibility and/or replace thumbnail
router.put(
  "/:tutorialId",
  requireModerator,
  populateThumbnailFileType,
  handleMulterUpload,
  applyImageMode,
  cloudinaryUpload,
  updateTutorial
);

export default router;