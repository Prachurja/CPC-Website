import express from "express";
import requireAdmin from "../middleware/guards/requireAdmin.middleware.js";

import { getTags, getTag, createTag, updateTag, deleteTag } from '../controllers/tags.controller.js'


const router = express.Router();

router.get('/', getTags);
router.get('/:id', getTag);
router.post('/', requireAdmin, createTag);
router.patch('/:id', requireAdmin, updateTag);
router.delete('/:id', requireAdmin, deleteTag);


export default router