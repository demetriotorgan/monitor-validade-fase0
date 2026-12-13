import express from 'express';
import { listarCategory, salvarCategory } from '../controllers/category.controller.js';

const router = express.Router();

router.post('/salvarCategory', salvarCategory);
router.get('/listarCategorys', listarCategory);

export default router;