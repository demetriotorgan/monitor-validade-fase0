import express from 'express';
import { listarProduct, salvarProduct } from '../controllers/product.controller.js';

const router = express.Router();

router.post('/salvarProduct', salvarProduct);
router.get('/listarProducts', listarProduct);

export default router;