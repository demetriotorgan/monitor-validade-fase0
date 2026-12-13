import mongoose from 'mongoose';
import type { ICriarProduct } from '../types/product.types.js';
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
