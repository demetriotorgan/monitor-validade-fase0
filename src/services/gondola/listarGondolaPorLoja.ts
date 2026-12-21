import type { ListarGondolaInputValidado } from '../../dtos/gondola.dto.js';
import { ErroCadastroGondola } from '../../erros/gondola.erros.js';
import { GondolaModel } from '../../models/Gondola.js';
import { StoreModel } from '../../models/Store.js';

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listarGondolaPorLoja(dados: ListarGondolaInputValidado) {
  const loja = await StoreModel.findById(dados.storeId).select('_id ativo').lean();
  if (!loja) throw new ErroCadastroGondola('Loja não encontrada', 404, 'STORE_NAO_ENCONTRADA');

  const filtro: Record<string, unknown> = { storeId: dados.storeId, ativo: dados.ativo ?? true };
  if (dados.busca) filtro.nome = { $regex: escaparRegex(dados.busca), $options: 'i' };
  return GondolaModel.find(filtro).sort({ nome: 1 });
}