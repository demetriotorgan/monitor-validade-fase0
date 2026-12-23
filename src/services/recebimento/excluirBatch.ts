import mongoose from 'mongoose';
import { BatchModel } from '../../models/Batch.js';
import { MovimentoModel } from '../../models/Movimento.js';
import { PerdaModel } from '../../models/Perda.js';
import { ErroRecebimento } from '../../erros/recebimento.erros.js';

interface ExcluirBatchInput {
  storeId: string;
  batchId: string;
  usuarioId: string;
}

export async function excluirBatch({ storeId, batchId, usuarioId }: ExcluirBatchInput) {
  const lote = await BatchModel.findOne({ _id: batchId, storeId, ativo: true });
  if (!lote) {
    throw new ErroRecebimento('Lote não encontrado nesta loja.', 404, 'RECEBIMENTO_LOTE_NAO_ENCONTRADO');
  }
  const [movimentos, perdas] = await Promise.all([
    MovimentoModel.countDocuments({ storeId, batchId: lote._id }),
    PerdaModel.countDocuments({ storeId, batchId: lote._id }),
  ]);
  if (movimentos > 0 || perdas > 0) {
    throw new ErroRecebimento(
      'Lote com movimento ou perda não pode ser excluído; corrija com estorno e ajuste.',
      409,
      'RECEBIMENTO_LOTE_COM_HISTORICO',
    );
  }
  lote.ativo = false;
  lote.atualizadoPor = new mongoose.Types.ObjectId(usuarioId);
  await lote.save();
  return lote;
}