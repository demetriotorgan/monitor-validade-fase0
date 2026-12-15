import express from 'express';
import { listarCategory, salvarCategory } from '../controllers/category.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';
import { autorizar } from '../middlewares/authorize.middleware.js';

const router = express.Router();

router.get('/listarCategorys',autenticar, validarAcessoLoja, listarCategory);
router.post('/salvarCategory',autenticar,autorizar('ADMIN', 'SUPERVISOR'),validarAcessoLoja, salvarCategory);




export default router;