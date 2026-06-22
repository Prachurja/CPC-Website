import express from "express";

import {
  signup,
  login,
} from "../controllers/auth.controller.js";

import upload from "../middleware/upload.middleware.js";
import cloudinaryUpload from "../middleware/cloudinaryUpload.middleware.js";

const router = express.Router();

router.post(
  "/signup",
  upload.fields([
    {
      name: "profilePicture",
      maxCount: 1,
    },
    {
      name: "hackerrankProfileScreenshot",
      maxCount: 1,
    },
  ]),
  cloudinaryUpload,
  signup
);

router.post(
  "/login",
  login
);

export default router;