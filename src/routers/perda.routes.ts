import express from 'express';
import { registrarPerdaController } from '../controllers/perda.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';

const router = express.Router();

router.post('/registrarPerda', autenticar, validarAcessoLoja, registrarPerdaController);

export default router;