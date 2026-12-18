import mongoose from 'mongoose';
import type { AtualizarProductInputValidado } from '../../dtos/product.dto.js';
import { ErroCadastroProduct } from '../../erros/product.erros.js';
import { CategoryModel } from '../../models/Category.js';
import { ProductModel } from '../../models/Product.js';
import { BatchModel } from '../../models/Batch.js';

export async function atualizarProduct(dados: AtualizarProductInputValidado, usuarioId: string) {
  const produto = await ProductModel.findOne({
    _id: dados.id,
    storeId: dados.storeId,
  });

  if (!produto) {
    throw new ErroCadastroProduct(
      'Produto não encontrado',
      404,
      'PRODUCT_NAO_ENCONTRADO'
    );
  }

  if (dados.categoriaId !== undefined) {
    const categoria = await CategoryModel.findById(dados.categoriaId)
      .select('_id storeId ativo')
      .lean();

    if (!categoria) {
      throw new ErroCadastroProduct(
        'Categoria não encontrada',
        404,
        'CATEGORY_NAO_ENCONTRADA'
      );
    }

    if (categoria.storeId.toString() !== dados.storeId) {
      throw new ErroCadastroProduct(
        'Categoria pertence a outra loja',
        409,
        'CATEGORY_OUTRA_LOJA'
      );
    }

    if (!categoria.ativo) {
      throw new ErroCadastroProduct(
        'Categoria inativa não pode receber produtos',
        409,
        'CATEGORY_INATIVA'
      );
    }

    produto.categoriaId = categoria._id;
  }

  const novoCodigoBarras =
    dados.codigoBarras === undefined ? produto.codigoBarras : dados.codigoBarras ?? undefined;

  const novoCodigoBalancaPlu =
    dados.codigoBalancaPlu === undefined
      ? produto.codigoBalancaPlu
      : dados.codigoBalancaPlu ?? undefined;

  if (!novoCodigoBarras && !novoCodigoBalancaPlu) {
    throw new ErroCadastroProduct(
      'Produto precisa manter pelo menos uma identidade operacional',
      409,
      'PRODUCT_IDENTIDADE_OBRIGATORIA'
    );
  }

  produto.codigoBarras = novoCodigoBarras;
  produto.codigoBalancaPlu = novoCodigoBalancaPlu;

  if (dados.nome !== undefined) {
    produto.nome = dados.nome;
  }

  if (dados.unidadeControle !== undefined) {
  if (dados.unidadeControle !== produto.unidadeControle) {
    const temLote = await BatchModel.exists({
      storeId: dados.storeId,
      productId: produto._id,
    });

    if (temLote) {
      throw new ErroCadastroProduct(
        'Produto com lote registrado não pode mudar a unidade de controle',
        409,
        'PRODUCT_UNIDADE_TRAVADA_COM_LOTE'
      );
    }
  }

  produto.unidadeControle = dados.unidadeControle;
}

  if (dados.codigosFornecedor !== undefined) {
    produto.codigosFornecedor = dados.codigosFornecedor;
  }

  if (dados.vidaUtilTipicaDias !== undefined) {
    produto.vidaUtilTipicaDias = dados.vidaUtilTipicaDias ?? undefined;
  }

  if (dados.antecedenciaPadraoDias !== undefined) {
    produto.antecedenciaPadraoDias = dados.antecedenciaPadraoDias ?? undefined;
  }

  if (dados.ativo !== undefined) {
    produto.ativo = dados.ativo;
  }
  produto.atualizadoPor = new mongoose.Types.ObjectId(usuarioId);

  await produto.save();

  return produto;
}