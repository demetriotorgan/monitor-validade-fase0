import express from 'express';
import { salvarProduct } from '../controllers/product.controller.js';

const router = express.Router();

router.post('/salvarProduct', salvarProduct);

export default router;