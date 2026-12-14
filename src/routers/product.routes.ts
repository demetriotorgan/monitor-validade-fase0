import express from 'express';
import { consultarRelatorioImportacaoProduct, consultarStatusImportacaoProduct, importarProducts, importarProductsExcel, listarProduct, salvarProduct } from '../controllers/product.controller.js';
import multer from 'multer';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = express.Router();

router.post('/salvarProduct', salvarProduct);
router.get('/listarProducts', listarProduct);
router.post('/importarProducts', importarProducts);
router.post('/importarProductsExcel',upload.single('arquivo'), importarProductsExcel);
router.get('/importacoes/:id/status', consultarStatusImportacaoProduct);
router.get('/importacoes/:id/relatorio', consultarRelatorioImportacaoProduct);
export default router;