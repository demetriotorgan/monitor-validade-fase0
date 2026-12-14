import { ErroCadastroProduct } from '../../erros/product.erros.js';
import { ProductModel } from '../../models/Product.js';

export async function inativarProduct(id: string, storeId: string) {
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

  await produto.save();

  return produto;
}