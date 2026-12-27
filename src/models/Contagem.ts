import mongoose, { Schema } from 'mongoose';
import type { IContagem } from '../types/contagem.types.js';

const contagemSchema = new Schema<IContagem>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    codigoUnico: { type: String, required: true, trim: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    produtoNomeSnapshot: { type: String, required: true, trim: true },
    categoriaId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    categoriaNomeSnapshot: { type: String, required: true, trim: true },
    loteSnapshot: { type: String, required: true, trim: true },
    validadeSnapshot: { type: String, required: true, trim: true },
    tipo: { type: String, enum: ['recomendada', 'intencional'], required: true },
    motivo: { type: String, trim: true },
    quantidadeContada: { type: Number, required: true, min: 0 },
    unidadeSnapshot: { type: String, required: true, trim: true },
    esperancaAnteriorSnapshot: { type: Number, required: true },
    incertezaAnteriorSnapshot: { type: Number, required: true },
    divergencia: { type: Number, required: true },
    periodoSnapshot: { type: String, enum: ['espera', 'alerta', 'vence-hoje', 'vencido'], required: true },
    idempotenciaChave: { type: String, required: true, trim: true },
    criadoPor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' }, versionKey: false },
);

contagemSchema.index({ storeId: 1, idempotenciaChave: 1 }, { unique: true });
contagemSchema.index({ storeId: 1, batchId: 1, criadoEm: 1 });

export const ContagemModel = mongoose.model<IContagem>('Contagem', contagemSchema);