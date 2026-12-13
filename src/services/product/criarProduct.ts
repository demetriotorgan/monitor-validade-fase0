import { ErroCadastroProduct } from '../../erros/product.erros.js'; 
import { CategoryModel } from '../../models/Category.js'; 
import { ProductModel } from '../../models/Product.js'; 
import { StoreModel } from '../../models/Store.js'; 
import type { CriarProductInputValidado } from '../../types/product.validator.type.js'; 
import { mapearParaCriarProduct } from '../../mappers/product.mapper.js';

export async function criarProduct(dados: CriarProductInputValidado) {
  const loja = await StoreModel.findById(dados.storeId)
    .select('_id ativo')
    .lean();

  if (!loja) {
    throw new ErroCadastroProduct('Loja não encontrada', 404);
  }

  if (!loja.ativo) {
    throw new ErroCadastroProduct(
      'Loja inativa não pode receber produtos',
      409
    );
  }

  const categoria = await CategoryModel.findById(dados.categoriaId)
    .select('_id storeId ativo')
    .lean();

  if (!categoria) {
    throw new ErroCadastroProduct('Categoria não encontrada', 404);
  }

  if (categoria.storeId.toString() !== dados.storeId) {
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

  const dadosProduct = mapearParaCriarProduct(dados);

  return ProductModel.create(dadosProduct);
}
