import mongoose from 'mongoose';
import { ErroCadastroProduct } from '../erros/product.erros.js';
import {
  inteiroPositivoOpcional,
  TAMANHO_MAX_CODIGO_PRODUCT,
  TAMANHO_MAX_NOME_PRODUCT,
  TAMANHO_MAX_ORIGEM_CADASTRO,
  TAMANHO_MAX_UNIDADE_CONTROLE,
  textoOpcional,
  validarCodigosFornecedor,
} from '../utils/product.utils.js';
import type {
  CriarProductInputValidado,
  ResultadoValidacao,
} from '../types/product.validator.type.js';
import { ListarProductInputValidado, ListarProductQueryDTO, ResultadoValidacaoProduct } from '../dtos/product.dto.js';

export function validarEntradaCriarProduct(
  corpo: unknown
): ResultadoValidacao<CriarProductInputValidado> {
  try {
    const dados = (corpo ?? {}) as Record<string, unknown>;
    const {
      storeId,
      codigoBarras,
      codigoBalancaPlu,
      nome,
      categoriaId,
      unidadeControle,
      codigosFornecedor,
      vidaUtilTipicaDias,
      antecedenciaPadraoDias,
      ativo,
      origemCadastro,
    } = dados;

    if (
      typeof storeId !== 'string' ||
      typeof categoriaId !== 'string' ||
      typeof nome !== 'string' ||
      typeof unidadeControle !== 'string'
    ) {
      throw new ErroCadastroProduct(
        'Loja, categoria, nome e unidade de controle devem ser strings válidas',
        400,
        'PRODUCT_CAMPOS_OBRIGATORIOS_INVALIDOS'
      );
    }

    if (!mongoose.isValidObjectId(storeId)) {
      throw new ErroCadastroProduct('Loja inválida', 400, 'PRODUCT_STORE_INVALIDA');
    }

    if (!mongoose.isValidObjectId(categoriaId)) {
      throw new ErroCadastroProduct('Categoria inválida', 400, 'PRODUCT_CATEGORY_INVALIDA');
    }

    if (ativo !== undefined && ativo !== null && typeof ativo !== 'boolean') {
      throw new ErroCadastroProduct('Ativo deve ser um booleano válido', 400, 'PRODUCT_ATIVO_INVALIDO');
    }

    const nomeLimpo = nome.trim();
    const unidadeControleLimpa = unidadeControle.trim().toLowerCase();
    const codigoBarrasLimpo = textoOpcional(codigoBarras, 'Código de barras');
    const codigoBalancaPluLimpo = textoOpcional(
      codigoBalancaPlu,
      'Código de balança PLU'
    );
    const origemCadastroLimpa = textoOpcional(
      origemCadastro,
      'Origem do cadastro'
    )?.toLowerCase();
    const vidaUtilTipica = inteiroPositivoOpcional(
      vidaUtilTipicaDias,
      'Vida útil típica'
    );
    const antecedenciaPadrao = inteiroPositivoOpcional(
      antecedenciaPadraoDias,
      'Antecedência padrão'
    );
    const codigosFornecedorValidados = validarCodigosFornecedor(codigosFornecedor);

    if (!nomeLimpo || !unidadeControleLimpa) {
      throw new ErroCadastroProduct(
        'Nome e unidade de controle são obrigatórios',
        400,
        'PRODUCT_NOME_UNIDADE_OBRIGATORIOS'
      );
    }

    if (!codigoBarrasLimpo && !codigoBalancaPluLimpo) {
      throw new ErroCadastroProduct(
        'O produto deve ter código de barras ou código de balança PLU',
        400,
        'PRODUCT_IDENTIDADE_OBRIGATORIA'
      );
    }

    if (nomeLimpo.length > TAMANHO_MAX_NOME_PRODUCT) {
      throw new ErroCadastroProduct(
        `O nome do produto deve ter no máximo ${TAMANHO_MAX_NOME_PRODUCT} caracteres`,
        400,
        'PRODUCT_NOME_MUITO_LONGO'
      );
    }

    if (
      codigoBarrasLimpo &&
      codigoBarrasLimpo.length > TAMANHO_MAX_CODIGO_PRODUCT
    ) {
      throw new ErroCadastroProduct(
        `O código de barras deve ter no máximo ${TAMANHO_MAX_CODIGO_PRODUCT} caracteres`,
        400,
        'PRODUCT_CODIGO_BARRAS_MUITO_LONGO'
      );
    }

    if (
      codigoBalancaPluLimpo &&
      codigoBalancaPluLimpo.length > TAMANHO_MAX_CODIGO_PRODUCT
    ) {
      throw new ErroCadastroProduct(
        `O código de balança PLU deve ter no máximo ${TAMANHO_MAX_CODIGO_PRODUCT} caracteres`,
        400,
        'PRODUCT_CODIGO_BALANCA_PLU_MUITO_LONGO'
      );
    }

    if (unidadeControleLimpa.length > TAMANHO_MAX_UNIDADE_CONTROLE) {
      throw new ErroCadastroProduct(
        `A unidade de controle deve ter no máximo ${TAMANHO_MAX_UNIDADE_CONTROLE} caracteres`,
        400,
        'PRODUCT_UNIDADE_CONTROLE_MUITO_LONGA'
      );
    }

    if (
      origemCadastroLimpa &&
      origemCadastroLimpa.length > TAMANHO_MAX_ORIGEM_CADASTRO
    ) {
      throw new ErroCadastroProduct(
        `A origem do cadastro deve ter no máximo ${TAMANHO_MAX_ORIGEM_CADASTRO} caracteres`,
        400,
        'PRODUCT_ORIGEM_CADASTRO_MUITO_LONGA'
      );
    }

    const dadosValidados: CriarProductInputValidado = {
      storeId,
      categoriaId,
      nome: nomeLimpo,
      unidadeControle: unidadeControleLimpa,
    };

    if (codigoBarrasLimpo) {
      dadosValidados.codigoBarras = codigoBarrasLimpo;
    }

    if (codigoBalancaPluLimpo) {
      dadosValidados.codigoBalancaPlu = codigoBalancaPluLimpo;
    }

    if (codigosFornecedorValidados !== undefined) {
      dadosValidados.codigosFornecedor = codigosFornecedorValidados;
    }

    if (vidaUtilTipica !== undefined) {
      dadosValidados.vidaUtilTipicaDias = vidaUtilTipica;
    }

    if (antecedenciaPadrao !== undefined) {
      dadosValidados.antecedenciaPadraoDias = antecedenciaPadrao;
    }

    if (ativo !== undefined && ativo !== null) {
      dadosValidados.ativo = ativo;
    }

    if (origemCadastroLimpa) {
      dadosValidados.origemCadastro = origemCadastroLimpa;
    }

    return { sucesso: true, dados: dadosValidados };
  } catch (error) {
    if (error instanceof ErroCadastroProduct) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
};

//-------Listar Products

export function validarEntradaListarProduct(
  query: ListarProductQueryDTO
): ResultadoValidacaoProduct<ListarProductInputValidado> {
  try {
    const {
      storeId,
      busca,
      codigoBarras,
      codigoBalancaPlu,
      categoriaId,
      ativo,
    } = query;

    if (typeof storeId !== 'string' || !storeId.trim()) {
      throw new ErroCadastroProduct(
        'Loja é obrigatória para listar produtos',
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

    const dados: ListarProductInputValidado = {
      storeId: storeIdLimpo,
    };

    const camposTexto = [
      ['busca', busca],
      ['codigoBarras', codigoBarras],
      ['codigoBalancaPlu', codigoBalancaPlu],
      ['categoriaId', categoriaId],
    ] as const;

    for (const [campo, valor] of camposTexto) {
      if (valor === undefined || valor === null || valor === '') {
        continue;
      }

      if (typeof valor !== 'string') {
        throw new ErroCadastroProduct(
          `${campo} deve ser uma string válida`,
          400,
          'PRODUCT_FILTRO_INVALIDO'
        );
      }

      const valorLimpo = valor.trim();

      if (valorLimpo) {
        dados[campo] = valorLimpo;
      }
    }

    if (dados.categoriaId && !mongoose.isValidObjectId(dados.categoriaId)) {
      throw new ErroCadastroProduct(
        'Categoria inválida',
        400,
        'PRODUCT_CATEGORIA_INVALIDA'
      );
    }

    if (ativo !== undefined && ativo !== null && ativo !== '') {
      if (ativo === true || ativo === 'true') {
        dados.ativo = true;
      } else if (ativo === false || ativo === 'false') {
        dados.ativo = false;
      } else {
        throw new ErroCadastroProduct(
          'Ativo deve ser true ou false',
          400,
          'PRODUCT_ATIVO_INVALIDO'
        );
      }
    }

    return { sucesso: true, dados };
  } catch (error) {
    if (error instanceof ErroCadastroProduct) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
};
