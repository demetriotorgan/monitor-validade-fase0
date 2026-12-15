import mongoose from 'mongoose';
import type { ProductListItemDTO, ProductResponseDTO } from '../dtos/product.dto.js';
import type { IProductDocument } from '../models/Product.js';
import type { ICriarProduct, ProductComCategoriaResolvida } from '../types/product.types.js';
import type { CriarProductInputValidado } from '../types/product.validator.type.js';

export function mapearParaCriarProduct(
  dados: CriarProductInputValidado
): ICriarProduct {
  const dadosProduct: ICriarProduct = {
    storeId: new mongoose.Types.ObjectId(dados.storeId),
    categoriaId: new mongoose.Types.ObjectId(dados.categoriaId),
    nome: dados.nome,
    unidadeControle: dados.unidadeControle,
  };

  if (dados.codigoBarras !== undefined) {
    dadosProduct.codigoBarras = dados.codigoBarras;
  }

  if (dados.codigoBalancaPlu !== undefined) {
    dadosProduct.codigoBalancaPlu = dados.codigoBalancaPlu;
  }

  if (dados.codigosFornecedor !== undefined) {
    dadosProduct.codigosFornecedor = dados.codigosFornecedor;
  }

  if (dados.vidaUtilTipicaDias !== undefined) {
    dadosProduct.vidaUtilTipicaDias = dados.vidaUtilTipicaDias;
  }

  if (dados.antecedenciaPadraoDias !== undefined) {
    dadosProduct.antecedenciaPadraoDias = dados.antecedenciaPadraoDias;
  }

  if (dados.ativo !== undefined) {
    dadosProduct.ativo = dados.ativo;
  }

  if (dados.origemCadastro !== undefined) {
    dadosProduct.origemCadastro = dados.origemCadastro;
  }

  return dadosProduct;
}

export function mapearParaProductResponseDTO(
  product: IProductDocument
): ProductResponseDTO {
  const resposta: ProductResponseDTO = {
    _id: product._id.toString(),
    storeId: product.storeId.toString(),
    categoriaId: product.categoriaId.toString(),
    nome: product.nome,
    unidadeControle: product.unidadeControle,
    codigosFornecedor: product.codigosFornecedor ?? [],
    ativo: product.ativo,
    origemCadastro: product.origemCadastro,
    criadoEm: product.criadoEm.toISOString(),
    atualizadoEm: product.atualizadoEm.toISOString(),
    criadoPor: product.criadoPor?.toString(),
    atualizadoPor: product.atualizadoPor?.toString(),
  };

  if (product.codigoBarras !== undefined) {
    resposta.codigoBarras = product.codigoBarras;
  }

  if (product.codigoBalancaPlu !== undefined) {
    resposta.codigoBalancaPlu = product.codigoBalancaPlu;
  }

  if (product.vidaUtilTipicaDias !== undefined) {
    resposta.vidaUtilTipicaDias = product.vidaUtilTipicaDias;
  }

  if (product.antecedenciaPadraoDias !== undefined) {
    resposta.antecedenciaPadraoDias = product.antecedenciaPadraoDias;
  }

  return resposta;
};

//--------Listar Product
export function mapearParaProductListItemDTO(
  product: ProductComCategoriaResolvida
): ProductListItemDTO {
  const item: ProductListItemDTO = {
    _id: product._id.toString(),
    storeId: product.storeId.toString(),
    categoriaId: product.categoriaId._id.toString(),
    categoriaNome: product.categoriaId.nome,
    categoriaSlug: product.categoriaId.slug,
    nome: product.nome,
    unidadeControle: product.unidadeControle,
    codigosFornecedor: product.codigosFornecedor ?? [],
    ativo: product.ativo,
    origemCadastro: product.origemCadastro,
  };

  if (product.codigoBarras !== undefined) {
    item.codigoBarras = product.codigoBarras;
  }

  if (product.codigoBalancaPlu !== undefined) {
    item.codigoBalancaPlu = product.codigoBalancaPlu;
  }

  if (product.vidaUtilTipicaDias !== undefined) {
    item.vidaUtilTipicaDias = product.vidaUtilTipicaDias;
  }

  if (product.antecedenciaPadraoDias !== undefined) {
    item.antecedenciaPadraoDias = product.antecedenciaPadraoDias;
  }

  return item;
}
