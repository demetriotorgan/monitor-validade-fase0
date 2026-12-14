import express from 'express';
import { listarCategory, salvarCategory } from '../controllers/category.controller.js';
import { atualizarProduct, inativarProduct } from '../controllers/product.controller.js';

const router = express.Router();

router.post('/salvarCategory', salvarCategory);
router.get('/listarCategorys', listarCategory);
router.patch('/atualizarProduct/:id', atualizarProduct);
router.patch('/inativarProduct/:id', inativarProduct);


export default router;