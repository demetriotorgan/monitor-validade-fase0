import type {
  CriarStoreInputValidado,
  StoreResponseDTO,
} from '../dtos/store.dto.js';
import type { IStoreDocument } from '../models/Store.js';
import type { ICriarStore } from '../types/store.types.js';

export function mapearParaCriarStore(
  dados: CriarStoreInputValidado
): ICriarStore {
  const dadosStore: ICriarStore = {
    nome: dados.nome,
    slug: dados.slug,
  };

  if (dados.ativo !== undefined) {
    dadosStore.ativo = dados.ativo;
  }

  return dadosStore;
}

export function mapearParaStoreResponseDTO(
  store: IStoreDocument
): StoreResponseDTO {
  return {
    _id: store._id.toString(),
    nome: store.nome,
    slug: store.slug,
    ativo: store.ativo,
    criadoEm: store.criadoEm.toISOString(),
    atualizadoEm: store.atualizadoEm.toISOString(),
  };
}