import { BatchModel } from '../../models/Batch.js';

interface ListarBatchesInput {
  storeId: string;
  codigoUnico?: string;
}

export async function listarBatches({ storeId, codigoUnico }: ListarBatchesInput) {
  const filtro: Record<string, unknown> = { storeId, ativo: true };
  if (codigoUnico) {
    filtro.codigoUnico = codigoUnico.trim().toUpperCase();
  }

  return BatchModel.find(filtro)
    .sort({ validade: 1, criadoEm: 1 })
    .populate('productId', 'nome codigoBarras codigoBalancaPlu categoriaId');
}