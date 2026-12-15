import mongoose from 'mongoose';
import { ErroCadastroProduct } from '../../erros/product.erros.js';
import { ProductModel } from '../../models/Product.js';

export async function inativarProduct(id: string, storeId: string, usuarioId: string) {
  const produto = await ProductModel.findOne({
    _id: id,
    storeId,
  });

  if (!produto) {
    throw new ErroCadastroProduct(
      'Produto não encontrado',
      404,
      'PRODUCT_NAO_ENCONTRADO'
    );
  }

  produto.ativo = false;

  produto.ativo = false;
  produto.atualizadoPor = new mongoose.Types.ObjectId(usuarioId);

  await produto.save();

  return produto;
}