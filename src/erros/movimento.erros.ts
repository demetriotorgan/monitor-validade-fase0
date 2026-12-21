import { AppError } from './app-error.js';

export class ErroMovimento extends AppError {
  constructor(mensagem: string, statusCode = 400, codigo = 'ERRO_MOVIMENTO') {
    super(mensagem, statusCode, codigo);
  }
}

export function traduzirErroMovimento(error: unknown): unknown {
  if (error instanceof Error && error.name === 'ValidationError') {
    const erros = (error as { errors?: Record<string, { message?: string }> }).errors ?? {};
    const mensagens = Object.values(erros).map((i) => i.message).filter(Boolean);
    return new ErroMovimento(mensagens.join('; ') || 'Dados do movimento inválidos', 400, 'MOVIMENTO_VALIDACAO');
  }
  return error;
}