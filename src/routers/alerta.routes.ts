import express from 'express';
import { consultarAlertaController, encerrarAlertaController, listarAlertasAbertosController, registrarAcaoAlertaController } from '../controllers/alerta.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';

const router = express.Router();

router.get('/listarAlertasAbertos', autenticar, validarAcessoLoja, listarAlertasAbertosController);
router.post('/registrarAcaoAlerta', autenticar, validarAcessoLoja, registrarAcaoAlertaController);
router.post('/encerrarAlerta', autenticar, validarAcessoLoja, encerrarAlertaController);
router.get('/consultarAlerta', autenticar, validarAcessoLoja, consultarAlertaController);

export default router;