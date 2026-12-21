import type { SalvarGondolaInputValidado } from '../../dtos/gondola.dto.js';
import { ErroCadastroGondola } from '../../erros/gondola.erros.js';
import { mapearParaCriarGondola } from '../../mappers/gondola.mapper.js';
import { CategoryModel } from '../../models/Category.js';
import { GondolaModel } from '../../models/Gondola.js';
import { StoreModel } from '../../models/Store.js';

export async function criarGondola(dados: SalvarGondolaInputValidado, usuarioId: string) {
  const loja = await StoreModel.findById(dados.storeId).select('_id ativo').lean();
  if (!loja) throw new ErroCadastroGondola('Loja não encontrada', 404, 'STORE_NAO_ENCONTRADA');
  if (!loja.ativo) throw new ErroCadastroGondola('Loja inativa não pode receber gôndolas', 409, 'STORE_INATIVA');

  if (dados.categoriaId) {
    const categoria = await CategoryModel.findOne({ _id: dados.categoriaId, storeId: dados.storeId })
      .select('_id').lean();
    if (!categoria) throw new ErroCadastroGondola('Categoria não encontrada nesta loja', 404, 'GONDOLA_CATEGORIA_NAO_ENCONTRADA');
  }

  return GondolaModel.create({
    ...mapearParaCriarGondola(dados),
    criadoPor: usuarioId,
    atualizadoPor: usuarioId,
  });
}