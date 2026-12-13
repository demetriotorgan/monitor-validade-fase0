/**
 * RF-32 - Classe Base de Erro
 * Todos os erros da aplicação herdam desta classe.
 * Usada por todos os controllers.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly codigo: string;

  constructor(mensagem: string, statusCode: number = 400, codigo: string = 'ERRO_GENERICO') {
    super(mensagem);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.codigo = codigo;

    // Mantém o stack trace correto no Node
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

