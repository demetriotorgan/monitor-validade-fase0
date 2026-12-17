import express from 'express';
import { atualizarProduct, consultarRelatorioImportacaoProduct, consultarStatusImportacaoProduct, importarProducts, importarProductsExcel, inativarProduct, listarProduct, salvarProduct } from '../controllers/product.controller.js';
import multer from 'multer';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';
import { validarAcessoImportacao } from '../middlewares/validar-acesso-importacao.middleware.js';
import { autorizar } from '../middlewares/authorize.middleware.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = express.Router();

router.get('/listarProducts',autenticar,validarAcessoLoja, listarProduct);
router.post('/salvarProduct',autenticar,autorizar('ADMIN', 'SUPERVISOR'), validarAcessoLoja, salvarProduct);
router.patch('/atualizarProduct/:id', autenticar, autorizar('ADMIN', 'SUPERVISOR'), validarAcessoLoja, atualizarProduct);

router.post('/importarProducts', autenticar, autorizar('ADMIN', 'SUPERVISOR'), validarAcessoLoja, importarProducts);
router.post('/importarProductsExcel',autenticar, autorizar('ADMIN', 'SUPERVISOR'), upload.single('arquivo'), validarAcessoLoja, importarProductsExcel);

router.get('/importacoes/:id/status',autenticar,validarAcessoImportacao, consultarStatusImportacaoProduct);
router.get('/importacoes/:id/relatorio',autenticar,validarAcessoImportacao, consultarRelatorioImportacaoProduct);

router.patch('/inativarProduct/:id',autenticar,autorizar('ADMIN', 'SUPERVISOR'),validarAcessoLoja, inativarProduct);

export default router;