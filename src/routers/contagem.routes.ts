import express from 'express';
import { registrarContagemController } from '../controllers/contagem.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';

const router = express.Router();

router.post('/registrarContagem', autenticar, validarAcessoLoja, registrarContagemController);

export default router;