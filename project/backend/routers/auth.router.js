import express from "express";

import {
  signup,
  login,
  me,
  logout
} from "../controllers/auth.controller.js";

import multerUpload from "../middleware/multerUpload.middleware.js";
import cloudinaryUpload from "../middleware/cloudinaryUpload.middleware.js";
import requireAuth from "../middleware/requireAuth.middleware.js";

const router = express.Router();

router.post(
  "/signup",
  multerUpload.fields([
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