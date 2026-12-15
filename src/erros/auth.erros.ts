import mongoose from 'mongoose';
import { AppError } from './app-error.js';

export class ErroAuth extends AppError {
  constructor(mensagem: string, statusCode = 400, codigo = 'AUTH_ERRO') {
    super(mensagem, statusCode, codigo);
    this.name = 'ErroAuth';
  }
}

export function traduzirErroAuth(error: unknown): unknown {
  if (error instanceof ErroAuth) {
    return error;
  }

  if (
    error instanceof mongoose.Error &&
    'code' in error &&
    error.code === 11000
  ) {
    return new ErroAuth('Email já cadastrado', 409, 'USER_EMAIL_DUPLICADO');
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const mensagens = Object.values(error.errors).map((erro) => erro.message);
    return new ErroAuth(mensagens.join('; '), 400, 'AUTH_VALIDACAO');
  }

  return error;
}