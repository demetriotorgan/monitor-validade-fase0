import { AppError } from "./app-error.js";

export class ErroCadastroStore extends AppError {
  constructor(mensagem: string, statusCode: number = 400, codigo: string = 'ERRO_CADASTRO_STORE') {
    super(mensagem, statusCode, codigo);
  }
};

function traduzirErroDuplicidadeStore(error: unknown): unknown {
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
};

function traduzirErroValidacaoStore(error: unknown): unknown {
  if (!(error instanceof Error) || error.name !== 'ValidationError') {
    return error;
  }

  const erros = (error as { errors?: Record<string, { message?: string }> }).errors ?? {};
  const mensagens = Object.values(erros)
    .map((item) => item.message)
    .filter((mensagem): mensagem is string => Boolean(mensagem));

  return new ErroCadastroStore(
    mensagens.length > 0 ? mensagens.join('; ') : 'Dados da loja inválidos',
    400,
    'STORE_VALIDACAO'
  );
}

export function traduzirErroStore(error: unknown): unknown {
  const erroValidacao = traduzirErroValidacaoStore(error);

  if (erroValidacao !== error) {
    return erroValidacao;
  }

  return traduzirErroDuplicidadeStore(error);
};

