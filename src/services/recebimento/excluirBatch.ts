import mongoose from 'mongoose';
import { BatchModel } from '../../models/Batch.js';
import { ErroRecebimento } from '../../erros/recebimento.erros.js';

interface ExcluirBatchInput {
  storeId: string;
  batchId: string;
  usuarioId: string;
}

export async function excluirBatch({ storeId, batchId, usuarioId }: ExcluirBatchInput) {
  const batch = await BatchModel.findOneAndUpdate(
    { _id: batchId, storeId, ativo: true },
    { ativo: false, atualizadoPor: new mongoose.Types.ObjectId(usuarioId) },
    { new: true },
  );
  if (!batch) {
    throw new ErroRecebimento('Lote não encontrado nesta loja.', 404, 'RECEBIMENTO_LOTE_NAO_ENCONTRADO');
  }
  return batch;
}