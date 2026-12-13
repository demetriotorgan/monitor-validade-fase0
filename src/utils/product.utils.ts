import { ErroCadastroProduct } from "../erros/product.erros.js";
import type { ICodigoFornecedor } from "../types/product.types.js";

export const TAMANHO_MAX_NOME_PRODUCT = 255;
export const TAMANHO_MAX_CODIGO_PRODUCT = 64;
export const TAMANHO_MAX_UNIDADE_CONTROLE = 40;
export const TAMANHO_MAX_ORIGEM_CADASTRO = 80;
export const TAMANHO_MAX_FORNECEDOR = 255;
export const TAMANHO_MAX_CPROD = 120;

export function textoOpcional(valor: unknown, campo: string): string | undefined {
  if (valor === undefined || valor === null) {
    return undefined;
  }

  if (typeof valor !== 'string') {
    throw new ErroCadastroProduct(
      `${campo} deve ser uma string válida`,
      400,
      'PRODUCT_CAMPO_TEXTO_INVALIDO'
    );
  }

  const texto = valor.trim();
  return texto ? texto : undefined;
}

export function inteiroPositivoOpcional(valor: unknown, campo: string): number | undefined {
  if (valor === undefined || valor === null) {
    return undefined;
  }

  if (typeof valor !== 'number' || !Number.isInteger(valor) || valor < 1) {
    throw new ErroCadastroProduct(
      `${campo} deve ser um número inteiro maior que zero`,
      400,
      'PRODUCT_CAMPO_NUMERICO_INVALIDO'
    );
  }

  return valor;
}

export function validarCodigosFornecedor(valor: unknown): ICodigoFornecedor[] | undefined {
  if (valor === undefined || valor === null) {
    return undefined;
  }

  if (!Array.isArray(valor)) {
    throw new ErroCadastroProduct(
      'Códigos de fornecedor devem ser uma lista válida',
      400,
      'PRODUCT_CODIGOS_FORNECEDOR_INVALIDOS'
    );
  }

  return valor.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new ErroCadastroProduct(
        'Cada código de fornecedor deve ser um objeto válido',
        400,
        'PRODUCT_CODIGO_FORNECEDOR_INVALIDO'
      );
    }

    const { fornecedor, cProd } = item as Record<string, unknown>;

    if (typeof fornecedor !== 'string' || typeof cProd !== 'string') {
      throw new ErroCadastroProduct(
        'Fornecedor e cProd devem ser strings válidas',
        400,
        'PRODUCT_CODIGO_FORNECEDOR_INVALIDO'
      );
    }

    const fornecedorLimpo = fornecedor.trim();
    const cProdLimpo = cProd.trim();

    if (!fornecedorLimpo || !cProdLimpo) {
      throw new ErroCadastroProduct(
        'Fornecedor e cProd são obrigatórios',
        400,
        'PRODUCT_CODIGO_FORNECEDOR_OBRIGATORIO'
      );
    }

    if (fornecedorLimpo.length > TAMANHO_MAX_FORNECEDOR) {
      throw new ErroCadastroProduct(
        `O fornecedor deve ter no máximo ${TAMANHO_MAX_FORNECEDOR} caracteres`,
        400,
        'PRODUCT_FORNECEDOR_MUITO_LONGO'
      );
    }

    if (cProdLimpo.length > TAMANHO_MAX_CPROD) {
      throw new ErroCadastroProduct(
        `O cProd deve ter no máximo ${TAMANHO_MAX_CPROD} caracteres`,
        400,
        'PRODUCT_CPROD_MUITO_LONGO'
      );
    }

    return {
      fornecedor: fornecedorLimpo,
      cProd: cProdLimpo,
    };
  });
}
