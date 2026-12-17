import { AppError } from "./app-error.js"; 

export class ErroRecebimento extends AppError {
  constructor(mensagem: string, statusCode: number, codigo: string) {
    super(mensagem, statusCode, codigo);
  }
}

export function traduzirErroRecebimento(erro: unknown): unknown {
  const codigoMongo = (erro as { code?: number })?.code;

  if (codigoMongo === 11000) {
    return new ErroRecebimento(
      'Lote duplicado para este produto nesta loja.',
      409,
      'RECEBIMENTO_LOTE_DUPLICADO',
    );
  }

  if ((erro as { name?: string })?.name === 'ValidationError') {
    return new ErroRecebimento(
      'Dados de recebimento inválidos.',
      400,
      'RECEBIMENTO_VALIDACAO',
    );
  }

  return erro;
}