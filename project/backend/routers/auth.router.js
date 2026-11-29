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
import Tag from "../models/tag.model.js";

const router = express.Router();

const populateSignUpFileTypes = async (req, res, next) => {
  const imageFileType = await Tag.findOne({ systemName: "image", __t: "FileType" });
  req.multerUploadConfigs = [
    {
      fieldName: "profilePicture",
      cloudinaryResourceType: "image",
      resolveFileType: () => imageFileType,
    },
    {
      fieldName: "hackerrankProfileScreenshot",
      cloudinaryResourceType: "image",
      resolveFileType: () => imageFileType,
    },
  ];
  next();
};

router.post(
  "/sign-up",
  populateSignUpFileTypes,
  handleMulterUpload,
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