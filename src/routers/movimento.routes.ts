import express from 'express';
import { consultarDerivadosController, registrarSaidaController } from '../controllers/movimento.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';

const router = express.Router();

router.post('/registrarSaida', autenticar, validarAcessoLoja, registrarSaidaController);
router.get('/consultarDerivados', autenticar, validarAcessoLoja, consultarDerivadosController);

export default router;