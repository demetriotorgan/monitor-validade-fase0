import express from 'express';
import { salvarCategory } from '../controllers/category.controller.js';

const router = express.Router();

router.post('/salvarCategory', salvarCategory);

export default router;