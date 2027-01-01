import { AppError } from './app-error.js';

export class ErroAlerta extends AppError {
  constructor(mensagem: string, statusCode = 400, codigo = 'ALERTA_ERRO') {
    super(mensagem, statusCode, codigo);
    this.name = 'ErroAlerta';
  }
}

export function traduzirErroAlerta(error: unknown): unknown {
  if (error instanceof ErroAlerta) {
    return error;
  }

  if (error instanceof Error && 'code' in error && error.code === 11000) {
    return new ErroAlerta(
      'Já existe um alerta ativo para este lote nesta loja',
      409,
      'ALERTA_ATIVO_DUPLICADO',
    );
  }

  return error;
}