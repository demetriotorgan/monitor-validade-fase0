import type { ListarProductInputValidado } from '../../dtos/product.dto.js';
import { ErroCadastroProduct } from '../../erros/product.erros.js';
import { ProductModel } from '../../models/Product.js';
import { StoreModel } from '../../models/Store.js';
import { ProductComCategoriaResolvida } from '../../types/product.types.js';

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listarProductPorLoja(
  dados: ListarProductInputValidado
): Promise<ProductComCategoriaResolvida[]> {
  const loja = await StoreModel.findById(dados.storeId)
    .select('_id ativo')
    .lean();

  if (!loja) {
    throw new ErroCadastroProduct(
      'Loja não encontrada',
      404,
      'STORE_NAO_ENCONTRADA'
    );
  }

  const filtro: Record<string, unknown> = {
    storeId: dados.storeId,
    ativo: dados.ativo ?? true,
  };

  if (dados.categoriaId) {
    filtro.categoriaId = dados.categoriaId;
  }

  if (dados.codigoBarras) {
    filtro.codigoBarras = dados.codigoBarras;
  }

  if (dados.codigoBalancaPlu) {
    filtro.codigoBalancaPlu = dados.codigoBalancaPlu;
  }

  if (dados.busca) {
    filtro.nome = {
      $regex: `^${escaparRegex(dados.busca)}`,
      $options: 'i',
    };
  }

  return ProductModel.find(filtro)
    .populate('categoriaId', 'nome slug')
    .sort({ nome: 1 }) as unknown as Promise<ProductComCategoriaResolvida[]>;
};