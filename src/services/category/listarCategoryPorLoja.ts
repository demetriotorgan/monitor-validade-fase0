import type { ListarCategoryInputValidado } from '../../dtos/category.dto.js';
import { ErroCadastroCategory } from '../../erros/category.erros.js';
import { CategoryModel } from '../../models/Category.js';
import { StoreModel } from '../../models/Store.js';

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listarCategoryPorLoja(
  dados: ListarCategoryInputValidado
) {
  const loja = await StoreModel.findById(dados.storeId)
    .select('_id ativo')
    .lean();

  if (!loja) {
    throw new ErroCadastroCategory(
      'Loja não encontrada',
      404,
      'STORE_NAO_ENCONTRADA'
    );
  }

  const filtro: Record<string, unknown> = {
    storeId: dados.storeId,
    ativo: dados.ativo ?? true,
  };

  if (dados.busca) {
    filtro.nome = {
      $regex: escaparRegex(dados.busca),
      $options: 'i',
    };
  }

  return CategoryModel.find(filtro).sort({ nome: 1 });
}