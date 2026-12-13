import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  ErroCadastroProduct,
  traduzirErroDuplicidadeProduct,
} from '../erros/product.erros.js';
import { CategoryModel } from '../models/Category.js';
import { ProductModel } from '../models/Product.js';
import { StoreModel } from '../models/Store.js';
import type { ICodigoFornecedor, ICriarProduct } from '../types/product.types.js';

const TAMANHO_MAX_NOME_PRODUCT = 255;
const TAMANHO_MAX_CODIGO_PRODUCT = 64;
const TAMANHO_MAX_UNIDADE_CONTROLE = 40;
const TAMANHO_MAX_ORIGEM_CADASTRO = 80;
const TAMANHO_MAX_FORNECEDOR = 255;
const TAMANHO_MAX_CPROD = 120;

function textoOpcional(valor: unknown, campo: string): string | undefined {
  if (valor === undefined || valor === null) {
    return undefined;
  }

  if (typeof valor !== 'string') {
    throw new ErroCadastroProduct(`${campo} deve ser uma string válida`, 400);
  }

  const texto = valor.trim();
  return texto ? texto : undefined;
}

function inteiroPositivoOpcional(valor: unknown, campo: string): number | undefined {
  if (valor === undefined || valor === null) {
    return undefined;
  }

  if (typeof valor !== 'number' || !Number.isInteger(valor) || valor < 1) {
    throw new ErroCadastroProduct(
      `${campo} deve ser um número inteiro maior que zero`,
      400
    );
  }

  return valor;
}

function validarCodigosFornecedor(valor: unknown): ICodigoFornecedor[] | undefined {
  if (valor === undefined || valor === null) {
    return undefined;
  }

  if (!Array.isArray(valor)) {
    throw new ErroCadastroProduct('Códigos de fornecedor devem ser uma lista válida', 400);
  }

  return valor.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new ErroCadastroProduct('Cada código de fornecedor deve ser um objeto válido', 400);
    }

    const { fornecedor, cProd } = item as Record<string, unknown>;

    if (typeof fornecedor !== 'string' || typeof cProd !== 'string') {
      throw new ErroCadastroProduct(
        'Fornecedor e cProd devem ser strings válidas',
        400
      );
    }

    const fornecedorLimpo = fornecedor.trim();
    const cProdLimpo = cProd.trim();

    if (!fornecedorLimpo || !cProdLimpo) {
      throw new ErroCadastroProduct('Fornecedor e cProd são obrigatórios', 400);
    }

    if (fornecedorLimpo.length > TAMANHO_MAX_FORNECEDOR) {
      throw new ErroCadastroProduct(
        `O fornecedor deve ter no máximo ${TAMANHO_MAX_FORNECEDOR} caracteres`,
        400
      );
    }

    if (cProdLimpo.length > TAMANHO_MAX_CPROD) {
      throw new ErroCadastroProduct(
        `O cProd deve ter no máximo ${TAMANHO_MAX_CPROD} caracteres`,
        400
      );
    }

    return {
      fornecedor: fornecedorLimpo,
      cProd: cProdLimpo,
    };
  });
}

export async function salvarProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const corpo = (req.body ?? {}) as Record<string, unknown>;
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
    } = corpo;

    if (
      typeof storeId !== 'string' ||
      typeof categoriaId !== 'string' ||
      typeof nome !== 'string' ||
      typeof unidadeControle !== 'string'
    ) {
      throw new ErroCadastroProduct(
        'Loja, categoria, nome e unidade de controle devem ser strings válidas',
        400
      );
    }

    if (!mongoose.isValidObjectId(storeId)) {
      throw new ErroCadastroProduct('Loja inválida', 400);
    }

    if (!mongoose.isValidObjectId(categoriaId)) {
      throw new ErroCadastroProduct('Categoria inválida', 400);
    }

    if (ativo !== undefined && typeof ativo !== 'boolean') {
      throw new ErroCadastroProduct('Ativo deve ser um booleano válido', 400);
    }

    const nomeLimpo = nome.trim();
    const unidadeControleLimpa = unidadeControle.trim().toLowerCase();
    const codigoBarrasLimpo = textoOpcional(codigoBarras, 'Código de barras');
    const codigoBalancaPluLimpo = textoOpcional(
      codigoBalancaPlu,
      'Código de balança PLU'
    );
    const origemCadastroLimpa = textoOpcional(origemCadastro, 'Origem do cadastro')
      ?.toLowerCase();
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
        400
      );
    }

    if (!codigoBarrasLimpo && !codigoBalancaPluLimpo) {
      throw new ErroCadastroProduct(
        'O produto deve ter código de barras ou código de balança PLU',
        400
      );
    }

    if (nomeLimpo.length > TAMANHO_MAX_NOME_PRODUCT) {
      throw new ErroCadastroProduct(
        `O nome do produto deve ter no máximo ${TAMANHO_MAX_NOME_PRODUCT} caracteres`,
        400
      );
    }

    if (
      codigoBarrasLimpo &&
      codigoBarrasLimpo.length > TAMANHO_MAX_CODIGO_PRODUCT
    ) {
      throw new ErroCadastroProduct(
        `O código de barras deve ter no máximo ${TAMANHO_MAX_CODIGO_PRODUCT} caracteres`,
        400
      );
    }

    if (
      codigoBalancaPluLimpo &&
      codigoBalancaPluLimpo.length > TAMANHO_MAX_CODIGO_PRODUCT
    ) {
      throw new ErroCadastroProduct(
        `O código de balança PLU deve ter no máximo ${TAMANHO_MAX_CODIGO_PRODUCT} caracteres`,
        400
      );
    }

    if (unidadeControleLimpa.length > TAMANHO_MAX_UNIDADE_CONTROLE) {
      throw new ErroCadastroProduct(
        `A unidade de controle deve ter no máximo ${TAMANHO_MAX_UNIDADE_CONTROLE} caracteres`,
        400
      );
    }

    if (
      origemCadastroLimpa &&
      origemCadastroLimpa.length > TAMANHO_MAX_ORIGEM_CADASTRO
    ) {
      throw new ErroCadastroProduct(
        `A origem do cadastro deve ter no máximo ${TAMANHO_MAX_ORIGEM_CADASTRO} caracteres`,
        400
      );
    }

    const loja = await StoreModel.findById(storeId).select('_id ativo').lean();

    if (!loja) {
      throw new ErroCadastroProduct('Loja não encontrada', 404);
    }

    if (!loja.ativo) {
      throw new ErroCadastroProduct('Loja inativa não pode receber produtos', 409);
    }

    const categoria = await CategoryModel.findById(categoriaId)
      .select('_id storeId ativo')
      .lean();

    if (!categoria) {
      throw new ErroCadastroProduct('Categoria não encontrada', 404);
    }

    if (categoria.storeId.toString() !== storeId) {
      throw new ErroCadastroProduct(
        'A categoria não pertence à loja informada',
        409
      );
    }

    if (!categoria.ativo) {
      throw new ErroCadastroProduct(
        'Categoria inativa não pode receber produtos',
        409
      );
    }

    const dadosProduct: ICriarProduct = {
      storeId,
      nome: nomeLimpo,
      categoriaId,
      unidadeControle: unidadeControleLimpa,
    };

    if (codigoBarrasLimpo) {
      dadosProduct.codigoBarras = codigoBarrasLimpo;
    }

    if (codigoBalancaPluLimpo) {
      dadosProduct.codigoBalancaPlu = codigoBalancaPluLimpo;
    }

    if (codigosFornecedorValidados !== undefined) {
      dadosProduct.codigosFornecedor = codigosFornecedorValidados;
    }

    if (vidaUtilTipica !== undefined) {
      dadosProduct.vidaUtilTipicaDias = vidaUtilTipica;
    }

    if (antecedenciaPadrao !== undefined) {
      dadosProduct.antecedenciaPadraoDias = antecedenciaPadrao;
    }

    if (ativo !== undefined) {
      dadosProduct.ativo = ativo;
    }

    if (origemCadastroLimpa) {
      dadosProduct.origemCadastro = origemCadastroLimpa;
    }

    const novoProduct = await ProductModel.create(dadosProduct);

    res.status(201).json({
      sucesso: true,
      mensagem: 'Produto criado com sucesso',
      dados: novoProduct,
    });
  } catch (error) {
    next(traduzirErroDuplicidadeProduct(error));
  }
}
