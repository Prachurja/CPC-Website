import express from "express";

import {
  signup,
  login,
} from "../controllers/auth.controller.js";

import multerUpload from "../middleware/multerUpload.middleware.js";
import cloudinaryUpload from "../middleware/cloudinaryUpload.middleware.js";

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

export default router;