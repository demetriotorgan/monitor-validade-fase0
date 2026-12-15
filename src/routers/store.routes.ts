import express from 'express';
import { criarStore, listarMinhasLojas } from '../controllers/store.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { autorizar } from '../middlewares/authorize.middleware.js';

const router = express.Router();

router.post('/criarStore', autenticar,  autorizar('ADMIN'), criarStore);
router.get('/lojas/minhas', autenticar, listarMinhasLojas);

export default router;