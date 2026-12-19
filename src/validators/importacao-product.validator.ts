import mongoose from 'mongoose';
import type {
  ImportarProductsInputValidado,
  ImportarProductsRequestDTO,
  LinhaImportacaoProductRequestDTO,
  LinhaImportacaoProductValidada,
} from '../dtos/importacao-product.dto.js'
import { ErroCadastroProduct } from '../erros/product.erros.js';

export type ResultadoValidacaoImportacao<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroCadastroProduct };

export function validarEntradaImportarProducts(
  corpo: ImportarProductsRequestDTO
): ResultadoValidacaoImportacao<ImportarProductsInputValidado> {
  try {
    const { storeId, linhas } = corpo;

    if (typeof storeId !== 'string' || !storeId.trim()) {
      throw new ErroCadastroProduct(
        'Loja é obrigatória para importar produtos',
        400,
        'PRODUCT_STORE_OBRIGATORIA'
      );
    }

    const storeIdLimpo = storeId.trim();

    if (!mongoose.isValidObjectId(storeIdLimpo)) {
      throw new ErroCadastroProduct(
        'Loja inválida',
        400,
        'PRODUCT_STORE_INVALIDA'
      );
    }

    if (!Array.isArray(linhas)) {
      throw new ErroCadastroProduct(
        'Linhas de importação devem ser uma lista',
        400,
        'IMPORTACAO_LINHAS_INVALIDAS'
      );
    }

    return {
      sucesso: true,
      dados: {
        storeId: storeIdLimpo,
        linhas: linhas as LinhaImportacaoProductRequestDTO[],
      },
    };
  } catch (error) {
    if (error instanceof ErroCadastroProduct) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
}

export function validarLinhaImportacaoProduct(
  linha: number,
  dadosBrutos: LinhaImportacaoProductRequestDTO
): ResultadoValidacaoImportacao<LinhaImportacaoProductValidada> {
  try {
    const {
      nome,
      categoriaSlug,
      unidadeControle,
      codigoBarras,
      codigoBalancaPlu,
      vidaUtilTipicaDias,
      antecedenciaPadraoDias,
      cProdFornecedor,
      nomeFornecedor,
    } = dadosBrutos;

    if (
      typeof nome !== 'string' ||
      !nome.trim() ||
      typeof categoriaSlug !== 'string' ||
      !categoriaSlug.trim() ||
      typeof unidadeControle !== 'string' ||
      !unidadeControle.trim()
    ) {
      throw new ErroCadastroProduct(
        'Nome, categoriaSlug e unidadeControle são obrigatórios',
        400,
        'IMPORTACAO_LINHA_CAMPOS_OBRIGATORIOS'
      );
    }

    const dados: LinhaImportacaoProductValidada = {
      linha,
      nome: nome.trim(),
      categoriaSlug: categoriaSlug.trim().toLowerCase(),
      unidadeControle: unidadeControle.trim(),
    };

    const camposIdentidade = [
      ['codigoBarras', codigoBarras],
      ['codigoBalancaPlu', codigoBalancaPlu],
    ] as const;

    for (const [campo, valor] of camposIdentidade) {
      if (valor === undefined || valor === null || valor === '') continue;

      if (typeof valor !== 'string' && typeof valor !== 'number') {
        throw new ErroCadastroProduct(
          `${campo} deve ser uma string válida`,
          400,
          'IMPORTACAO_LINHA_IDENTIDADE_INVALIDA'
        );
      }

      const valorLimpo = String(valor).trim();

      if (valorLimpo) {
        dados[campo] = valorLimpo;
      }
    }

    if (!dados.codigoBarras && !dados.codigoBalancaPlu) {
      throw new ErroCadastroProduct(
        'Produto sem identidade operacional',
        400,
        'PRODUCT_IDENTIDADE_OBRIGATORIA'
      );
    }

    const camposNumero = [
      ['vidaUtilTipicaDias', vidaUtilTipicaDias],
      ['antecedenciaPadraoDias', antecedenciaPadraoDias],
    ] as const;

    for (const [campo, valor] of camposNumero) {
      if (valor === undefined || valor === null || valor === '') {
        if (campo === 'vidaUtilTipicaDias') {
          throw new ErroCadastroProduct(
            'Vida útil típica é obrigatória para produto monitorado',
            400,
            'PRODUCT_VIDA_UTIL_OBRIGATORIA'
          );
        }
        continue;
      }

      const numero = typeof valor === 'string' ? Number(valor) : valor;

      if (
        typeof numero !== 'number' ||
        !Number.isInteger(numero) ||
        numero < 1
      ) {
        throw new ErroCadastroProduct(
          `${campo} deve ser um número inteiro maior que zero`,
          400,
          'IMPORTACAO_LINHA_NUMERO_INVALIDO'
        );
      }

      dados[campo] = numero;
    }

    if (cProdFornecedor !== undefined && cProdFornecedor !== null && cProdFornecedor !== '') {
      dados.cProdFornecedor = String(cProdFornecedor).trim();
    }

    if (nomeFornecedor !== undefined && nomeFornecedor !== null && nomeFornecedor !== '') {
      dados.nomeFornecedor = String(nomeFornecedor).trim();
    }

    return { sucesso: true, dados };
  } catch (error) {
    if (error instanceof ErroCadastroProduct) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
}