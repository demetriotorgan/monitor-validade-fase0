import express from 'express';
import { listarGondola, salvarGondola } from '../controllers/gondola.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';
import { autorizar } from '../middlewares/authorize.middleware.js';

const router = express.Router();

router.get('/listarGondolas', autenticar, validarAcessoLoja, listarGondola);
router.post('/salvarGondola', autenticar, autorizar('ADMIN', 'SUPERVISOR'), validarAcessoLoja, salvarGondola);

export default router;