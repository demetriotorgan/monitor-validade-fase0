import type { CriarStoreInputValidado } from '../../dtos/store.dto.js';
import { mapearParaCriarStore } from '../../mappers/store.mapper.js';
import { StoreModel } from '../../models/Store.js';


export async function criarStore(dados: CriarStoreInputValidado) {
  return StoreModel.create(mapearParaCriarStore(dados));
}

