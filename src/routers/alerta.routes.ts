import express from 'express';
import { listarAlertasAbertosController } from '../controllers/alerta.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';

const router = express.Router();

router.get('/listarAlertasAbertos', autenticar, validarAcessoLoja, listarAlertasAbertosController);

export default router;