import { AppError } from "./app-error.js";

export class ErroCadastroStore extends AppError {
  constructor(mensagem: string, statusCode: number = 400, codigo: string = 'ERRO_CADASTRO_STORE') {
    super(mensagem, statusCode, codigo);
  }
};

export function traduzirErroDuplicidadeStore(error: unknown): unknown {
  if (!(error instanceof Error) || !('code' in error) || error.code !== 11000) {
    return error;
  }

  const chaves = (error as { keyPattern?: Record<string, unknown> }).keyPattern ?? {};

  if ('slug' in chaves) {
    return new ErroCadastroStore(
      'Já existe uma loja cadastrada com esse slug',
      409,
      'STORE_SLUG_DUPLICADO'
    );
  }

  return error;
}