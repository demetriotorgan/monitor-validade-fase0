import express from 'express';
import { importarProducts, listarProduct, salvarProduct } from '../controllers/product.controller.js';

const router = express.Router();

router.post('/salvarProduct', salvarProduct);
router.get('/listarProducts', listarProduct);
router.post('/importarProducts', importarProducts);
export default router;