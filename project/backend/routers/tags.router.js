import express from "express";
import requireAuth from "../middleware/guards/requireAuth.middleware.js";
import requireAdmin from "../middleware/guards/requireAuth.middleware.js";
import requireModerator from "../middleware/guards/requireModerator.middleware.js";

import { getTags, getTag, createTag, updateTag, deleteTag } from '../controllers/tags.controller.js'


const router = express.Router();

router.get('/', requireAuth, requireModerator, getTags);
router.get('/:id', getTag);
router.post('/', requireAuth, requireAdmin, createTag);
router.patch('/:id', requireAuth, requireAdmin, updateTag);
router.delete('/:id', requireAuth, requireAdmin, deleteTag);


export default router