import type {
  ListarProductInputValidado,
  PaginacaoDTO,
} from '../../dtos/product.dto.js';
import { ErroCadastroProduct } from '../../erros/product.erros.js';
import { ProductModel } from '../../models/Product.js';
import { StoreModel } from '../../models/Store.js';
import { ProductComCategoriaResolvida } from '../../types/product.types.js';

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface ListarProductPorLojaResultado {
  produtos: ProductComCategoriaResolvida[];
  paginacao: PaginacaoDTO;
}

export async function listarProductPorLoja(
  dados: ListarProductInputValidado,
): Promise<ListarProductPorLojaResultado> {
  const loja = await StoreModel.findById(dados.storeId)
    .select('_id ativo')
    .lean();

  if (!loja) {
    throw new ErroCadastroProduct(
      'Loja não encontrada',
      404,
      'STORE_NAO_ENCONTRADA',
    );
  }

  const filtro: Record<string, unknown> = {
    storeId: dados.storeId,
  };

  if (dados.ativo !== 'todos') {
    filtro.ativo = dados.ativo ?? true;
  }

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

  const total = await ProductModel.countDocuments(filtro);
  const totalPaginas = Math.max(1, Math.ceil(total / dados.limite));
  const salto = (dados.pagina - 1) * dados.limite;

  const produtos = (await ProductModel.find(filtro)
    .populate('categoriaId', 'nome slug')
    .sort({ nome: 1, _id: 1 })
    .skip(salto)
    .limit(dados.limite)) as unknown as ProductComCategoriaResolvida[];

  return {
    produtos,
    paginacao: {
      pagina: dados.pagina,
      limite: dados.limite,
      total,
      totalPaginas,
      temAnterior: dados.pagina > 1,
      temProxima: dados.pagina < totalPaginas,
    },
  };
}