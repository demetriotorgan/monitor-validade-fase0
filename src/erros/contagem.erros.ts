import { AppError } from './app-error.js';

export class ErroContagem extends AppError {
  constructor(mensagem: string, statusCode = 400, codigo = 'ERRO_CONTAGEM') {
    super(mensagem, statusCode, codigo);
  }
}

export function traduzirErroContagem(error: unknown): unknown {
  if (error instanceof Error && error.name === 'ValidationError') {
    const erros = (error as { errors?: Record<string, { message?: string }> }).errors ?? {};
    const mensagens = Object.values(erros).map((i) => i.message).filter(Boolean);
    return new ErroContagem(mensagens.join('; ') || 'Dados da contagem inválidos', 400, 'CONTAGEM_VALIDACAO');
  }
  return error;
}