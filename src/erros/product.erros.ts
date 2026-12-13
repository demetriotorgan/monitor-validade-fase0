import { AppError } from './app-error.js';

export class ErroCadastroProduct extends AppError {
  constructor(
    mensagem: string,
    statusCode: number = 400,
    codigo: string = 'ERRO_CADASTRO_PRODUCT'
  ) {
    super(mensagem, statusCode, codigo);
  }
}

function traduzirErroValidacaoProduct(error: unknown): unknown {
  if (!(error instanceof Error) || error.name !== 'ValidationError') {
    return error;
  }

  const erros = (error as { errors?: Record<string, { message?: string }> }).errors ?? {};
  const mensagens = Object.values(erros)
    .map((item) => item.message)
    .filter((mensagem): mensagem is string => Boolean(mensagem));

  return new ErroCadastroProduct(
    mensagens.length > 0 ? mensagens.join('; ') : 'Dados do produto inválidos',
    400,
    'PRODUCT_VALIDACAO'
  );
}

export function traduzirErroDuplicidadeProduct(error: unknown): unknown {
  if (!(error instanceof Error) || !('code' in error) || error.code !== 11000) {
    return error;
  }

  const chaves = (error as { keyPattern?: Record<string, unknown> }).keyPattern ?? {};

  if ('storeId' in chaves && 'codigoBarras' in chaves) {
    return new ErroCadastroProduct(
      'Já existe um produto ativo cadastrado com esse código de barras nesta loja',
      409,
      'PRODUCT_CODIGO_BARRAS_DUPLICADO'
    );
  }

  if ('storeId' in chaves && 'codigoBalancaPlu' in chaves) {
    return new ErroCadastroProduct(
      'Já existe um produto ativo cadastrado com esse código de balança PLU nesta loja',
      409,
      'PRODUCT_CODIGO_BALANCA_PLU_DUPLICADO'
    );
  }

  return error;
}

export function traduzirErroProduct(error: unknown): unknown {
  const erroValidacao = traduzirErroValidacaoProduct(error);

  if (erroValidacao !== error) {
    return erroValidacao;
  }

  return traduzirErroDuplicidadeProduct(error);
}
