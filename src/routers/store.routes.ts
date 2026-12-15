import express from 'express';
import { criarStore } from '../controllers/store.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { autorizar } from '../middlewares/authorize.middleware.js';

const router = express.Router();

router.post('/criarStore', autenticar,  autorizar('ADMIN'), criarStore);

export default router;