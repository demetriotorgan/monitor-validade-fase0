import { StoreModel } from '../../models/Store.js';

export async function listarLojasPermitidas(storeIds: string[]) {
  return StoreModel.find({
    _id: { $in: storeIds },
    ativo: true,
  }).sort({ nome: 1 });
}