import express from 'express';
import multer from 'multer';
import { autenticar } from '../middlewares/auth.middleware.js';
import { autorizar } from '../middlewares/authorize.middleware.js';
import { validarAcessoLoja } from '../middlewares/validar-acesso-loja.middleware.js';
import { validarAcessoRecebimento } from '../middlewares/validar-acesso-recebimento.middleware.js';
import { baixarEtiquetaPdf, consultarRelatorioRecebimento, consultarStatusRecebimento, excluirLote, importarRecebimentoExcel, listarLotes, registrarRecebimentoManual } from '../controllers/recebimento.controller.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = express.Router();

router.post(
  '/importarRecebimentoExcel',
  autenticar,
  autorizar('ADMIN', 'SUPERVISOR'),
  upload.single('arquivo'),
  validarAcessoLoja,
  importarRecebimentoExcel,
);

router.get(
  '/recebimentos/:id/status',
  autenticar,
  validarAcessoRecebimento,
  consultarStatusRecebimento,
);

router.get(
  '/recebimentos/:id/relatorio',
  autenticar,
  validarAcessoRecebimento,
  consultarRelatorioRecebimento,
);

router.post(
  '/recebimentoManual',
  autenticar,
  autorizar('ADMIN', 'SUPERVISOR'),
  validarAcessoLoja,
  registrarRecebimentoManual,
);

router.get(
  '/listarBatches',
  autenticar,
  validarAcessoLoja,
  listarLotes,
);

router.get(
  '/batches/:id/etiqueta.pdf',
  autenticar,
  validarAcessoLoja,
  baixarEtiquetaPdf,
);

router.delete(
  '/batches/:id',
  autenticar,
  autorizar('ADMIN', 'SUPERVISOR'),
  validarAcessoLoja,
  excluirLote,
);


export default router;