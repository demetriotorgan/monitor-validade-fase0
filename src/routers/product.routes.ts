import express from 'express';
import { consultarRelatorioImportacaoProduct, consultarStatusImportacaoProduct, importarProducts, importarProductsExcel, listarProduct, salvarProduct } from '../controllers/product.controller.js';
import multer from 'multer';
import { autenticar } from '../middlewares/auth.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';
import { validarAcessoImportacao } from '../middlewares/validar-acesso-importacao.middleware.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = express.Router();

router.get('/listarProducts',autenticar,validarAcessoLoja, listarProduct);
router.post('/salvarProduct', salvarProduct);
router.post('/importarProducts', importarProducts);
router.post('/importarProductsExcel',upload.single('arquivo'), importarProductsExcel);
router.get('/importacoes/:id/status',autenticar,validarAcessoImportacao, consultarStatusImportacaoProduct);
router.get('/importacoes/:id/relatorio',autenticar,validarAcessoImportacao, consultarRelatorioImportacaoProduct);
export default router;