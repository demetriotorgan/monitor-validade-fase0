import mongoose, { Schema } from 'mongoose';
import type { IAlerta, IEncerramentoAlerta } from '../types/alerta.types.js';

const encerramentoSchema = new Schema<IEncerramentoAlerta>(
  {
    desfecho: {
      type: String,
      enum: ['vendido-ou-esgotado', 'perda', 'vencido', 'recolhido-fornecedor', 'outro'],
      required: true,
    },
    observacao: { type: String, trim: true },
    encerradoPor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    encerradoEm: { type: Date, required: true },
    quantidadeRiscoSnapshot: { type: Number, required: true, min: 0 },
    valorRiscoSnapshot: { type: Number, required: true, min: 0 },
  },
  { _id: false, versionKey: false },
);

const alertaSchema = new Schema<IAlerta>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    alertaAnteriorId: { type: Schema.Types.ObjectId, ref: 'Alerta' },
    fase: { type: String, enum: ['emitido', 'em-acao', 'encerrado'], required: true },
    periodoNascimento: {
      type: String,
      enum: ['espera', 'alerta', 'vence-hoje', 'vencido'],
      required: true,
    },
    diasRestantesNascimento: { type: Number, required: true },
    quantidadeRiscoNascimento: { type: Number, required: true, min: 0 },
    valorRiscoNascimento: { type: Number, required: true, min: 0 },
    encerramento: { type: encerramentoSchema },
  },
  { timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' }, versionKey: false },
);

alertaSchema.index(
  { storeId: 1, batchId: 1 },
  { unique: true, partialFilterExpression: { fase: { $in: ['emitido', 'em-acao'] } } },
);
alertaSchema.index({ storeId: 1, fase: 1, criadoEm: 1 });

export const AlertaModel = mongoose.model<IAlerta>('Alerta', alertaSchema);