import type { SalvarCategoryInputValidado } from '../../dtos/category.dto.js';
import { ErroCadastroCategory } from '../../erros/category.erros.js';
import { mapearParaCriarCategory } from '../../mappers/category.mapper.js';
import { CategoryModel } from '../../models/Category.js';
import { StoreModel } from '../../models/Store.js';
import type { ICriarCategory } from '../../types/category.types.js';

export async function criarCategory(dados: SalvarCategoryInputValidado, usuarioId: string) {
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

  if (!loja.ativo) {
    throw new ErroCadastroCategory(
      'Loja inativa não pode receber categorias',
      409,
      'STORE_INATIVA'
    );
  }

  return CategoryModel.create({
    ...mapearParaCriarCategory(dados),
    criadoPor: usuarioId,
    atualizadoPor: usuarioId,
  });
}