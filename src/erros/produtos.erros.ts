import { AppError } from "./app-error.js";

/**
 * RF-33 - ErroCadastroProduto
 * Usado no cadastro de produto (salvarProduto)
 * Herda de: Classe Base RF-32
 */
export class ErroCadastroProduto extends AppError {
  constructor(mensagem: string, statusCode: number = 400) {
    super(mensagem, statusCode, 'ERRO_CADASTRO_PRODUTO');
  }
}

/**
 * RF-35 - ErroEdicao
 * Usado na edição de produto + validade
 * Herda de: Classe Base RF-32
 * Ex: tentar editar produto com código duplicado, tentar editar registro VENCIDO / ENCERRADO
 */
export class ErroEdicao extends AppError {
  constructor(mensagem: string, statusCode: number = 400, codigo: string = 'ERRO_EDICAO') {
    super(mensagem, statusCode, codigo);
  }
}