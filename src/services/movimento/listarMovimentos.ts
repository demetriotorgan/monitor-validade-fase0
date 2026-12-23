import { MovimentoModel } from '../../models/Movimento.js';

export async function listarMovimentos(storeId: string, codigoUnico: string) {
  return MovimentoModel.find({ storeId, codigoUnico: codigoUnico.trim().toUpperCase() })
    .sort({ criadoEm: -1 })
    .lean();
}