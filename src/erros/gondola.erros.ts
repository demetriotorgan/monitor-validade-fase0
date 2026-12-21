import { AppError } from './app-error.js';

export class ErroCadastroGondola extends AppError {
  constructor(mensagem: string, statusCode = 400, codigo = 'ERRO_CADASTRO_GONDOLA') {
    super(mensagem, statusCode, codigo);
  }
}

export function traduzirErroGondola(error: unknown): unknown {
  if (error instanceof Error && 'code' in error && error.code === 11000) {
    return new ErroCadastroGondola(
      'Já existe uma gôndola ativa com esse nome nesta loja', 409, 'GONDOLA_NOME_DUPLICADO'
    );
  }
  if (error instanceof Error && error.name === 'ValidationError') {
    const erros = (error as { errors?: Record<string, { message?: string }> }).errors ?? {};
    const mensagens = Object.values(erros).map((i) => i.message).filter(Boolean);
    return new ErroCadastroGondola(mensagens.join('; ') || 'Dados da gôndola inválidos', 400, 'GONDOLA_VALIDACAO');
  }
  return error;
}