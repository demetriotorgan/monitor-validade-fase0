import { AppError } from './app-error.js';

export class ErroCadastroCategory extends AppError {
  constructor(
    mensagem: string,
    statusCode: number = 400,
    codigo: string = 'ERRO_CADASTRO_CATEGORY'
  ) {
    super(mensagem, statusCode, codigo);
  }
}

export function traduzirErroDuplicidadeCategory(error: unknown): unknown {
  if (!(error instanceof Error) || !('code' in error) || error.code !== 11000) {
    return error;
  }

  const chaves = (error as { keyPattern?: Record<string, unknown> }).keyPattern ?? {};

  if ('storeId' in chaves && 'slug' in chaves) {
    return new ErroCadastroCategory(
      'Já existe uma categoria cadastrada com esse slug nesta loja',
      409,
      'CATEGORY_SLUG_DUPLICADO'
    );
  }

  return error;
}