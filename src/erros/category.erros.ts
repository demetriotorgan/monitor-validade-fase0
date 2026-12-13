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

function traduzirErroDuplicidadeCategory(error: unknown): unknown {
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
};

function traduzirErroValidacaoCategory(error: unknown): unknown {
  if (!(error instanceof Error) || error.name !== 'ValidationError') {
    return error;
  }

  const erros = (error as { errors?: Record<string, { message?: string }> }).errors ?? {};
  const mensagens = Object.values(erros)
    .map((item) => item.message)
    .filter((mensagem): mensagem is string => Boolean(mensagem));

  return new ErroCadastroCategory(
    mensagens.length > 0 ? mensagens.join('; ') : 'Dados da categoria inválidos',
    400,
    'CATEGORY_VALIDACAO'
  );
}

export function traduzirErroCategory(error: unknown): unknown {
  const erroValidacao = traduzirErroValidacaoCategory(error);

  if (erroValidacao !== error) {
    return erroValidacao;
  }

  return traduzirErroDuplicidadeCategory(error);
}