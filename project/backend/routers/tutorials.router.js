import express from "express";

import requireAuth from "../middleware/guards/requireAuth.middleware.js";
import requireModerator from "../middleware/guards/requireModerator.middleware.js";
import optionalAuth from "../middleware/guards/optionalAuth.middleware.js";

import { createTutorial, getTutorials } from "../controllers/tutorials.controller.js";

import handleMulterUpload from "../middleware/upload/handleMulterUpload.middleware.js";
import cloudinaryUpload from "../middleware/upload/cloudinaryUpload.middleware.js";

import Tag from "../models/tag.model.js";

const router = express.Router();

router.get("/", optionalAuth, getTutorials);

router.post(
  "/",
  requireAuth,
  requireModerator,
  handleMulterUpload([
    {
      fieldName: "thumbnail",
      resolveFileType: async () => await Tag.findOne({ systemName: "image", __t: "FileType" }),
    },
  ]),
  cloudinaryUpload,
  createTutorial
);

export default router;
