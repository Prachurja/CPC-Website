import express from "express";
import {
    getFileTypes,
    createFileType,
    updateFileType
} from "../controllers/fileTypes.controller.js";

const router = express.Router();

router.get("/", getFileTypes);
router.post("/", createFileType);
router.patch("/", updateFileType);

export default router;