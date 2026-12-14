import express from 'express';
import { criarUsuarioController, inativarUsuarioController, listarUsuariosController } from '../controllers/auth.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { autorizar } from '../middlewares/authorize.middleware.js';

const userRouter = express.Router();

userRouter.post('/usuarios', autenticar, autorizar('ADMIN'), criarUsuarioController);
userRouter.get('/usuarios', autenticar, autorizar('ADMIN'), listarUsuariosController);
userRouter.patch('/usuarios/:id/inativar', autenticar, autorizar('ADMIN'), inativarUsuarioController);

export default userRouter;