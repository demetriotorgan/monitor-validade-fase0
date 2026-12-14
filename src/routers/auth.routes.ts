import express from 'express';
import { loginController, meController } from '../controllers/auth.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';

const authRouter = express.Router();

authRouter.post('/auth/login', loginController);
authRouter.get('/auth/me', autenticar, meController);

export default authRouter;
