import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { createNote, delNote, getAll, getById, updateNote } from "../controllers/note.controller.js";

const router = Router()
router.use(requireAuth)

router.get('/', getAll)
router.get('/:id', getById)
router.post('/create', createNote)
router.put('/:id', updateNote)
router.delete('/:id',delNote)

export default router