import express from 'express';
import { listarCategory, salvarCategory } from '../controllers/category.controller.js';
import { atualizarProduct, inativarProduct } from '../controllers/product.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';

const router = express.Router();

router.get('/listarCategorys',autenticar, validarAcessoLoja, listarCategory);
router.post('/salvarCategory', salvarCategory);
router.patch('/atualizarProduct/:id', atualizarProduct);
router.patch('/inativarProduct/:id', inativarProduct);


export default router;