import { AppError } from './app-error.js';

export class ErroPerda extends AppError {
  constructor(mensagem: string, statusCode = 400, codigo = 'ERRO_PERDA') {
    super(mensagem, statusCode, codigo);
  }
}

export function traduzirErroPerda(error: unknown): unknown {
  if (error instanceof Error && error.name === 'ValidationError') {
    const erros = (error as { errors?: Record<string, { message?: string }> }).errors ?? {};
    const mensagens = Object.values(erros).map((i) => i.message).filter(Boolean);
    return new ErroPerda(mensagens.join('; ') || 'Dados da perda inválidos', 400, 'PERDA_VALIDACAO');
  }
  return error;
}