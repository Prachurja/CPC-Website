import express from "express";

import {
  signUp,
  login,
  me,
  logout
} from "../controllers/auth.controller.js";

import handleMulterUpload from "../middleware/upload/handleMulterUpload.middleware.js";
import cloudinaryUpload from "../middleware/upload/cloudinaryUpload.middleware.js";
import requireAuth from "../middleware/guards/requireAuth.middleware.js";
import FileType from "../models/fileType.model.js";

const router = express.Router();

router.post(
  "/sign-up",
  handleMulterUpload([
    {
      fieldName: "profilePicture",
      resolveFileType: async (req) => await FileType.findOne({ name: "image" }),
    },
    {
      fieldName: "hackerrankProfileScreenshot",
      resolveFileType: async (req) => await FileType.findOne({ name: "image" }),
    },
  ]),
  cloudinaryUpload,
  signUp
);

router.post(
  "/login",
  login
);

router.get(
  "/me",
  requireAuth,
  me
);

router.post(
  "/logout",
  requireAuth,
  logout
);

export default router;