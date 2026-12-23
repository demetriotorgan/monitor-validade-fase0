import express from 'express';
import { ajustarEstoqueController, consultarDerivadosController, estornarMovimentoController, listarMovimentosController, registrarSaidaController } from '../controllers/movimento.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';
import { autorizar } from '../middlewares/authorize.middleware.js';

const router = express.Router();

router.post('/registrarSaida', autenticar, validarAcessoLoja, registrarSaidaController);
router.get('/consultarDerivados', autenticar, validarAcessoLoja, consultarDerivadosController);
router.post('/estornarMovimento', autenticar, validarAcessoLoja, estornarMovimentoController);
router.post('/ajustarEstoque', autenticar, autorizar('ADMIN', 'SUPERVISOR'), validarAcessoLoja, ajustarEstoqueController);
router.get('/listarMovimentos', autenticar, validarAcessoLoja, listarMovimentosController);

export default router;