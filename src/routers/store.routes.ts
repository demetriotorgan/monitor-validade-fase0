import express from 'express';
import { criarStore } from '../controllers/store.controller.js';

const router = express.Router();

router.post('/criarStore', criarStore);

export default router;