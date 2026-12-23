import mongoose, { Schema, Document } from 'mongoose';
import type { IMovimento } from '../types/movimento.types.js';

export interface IMovimentoDocument extends IMovimento, Document { }

const MovimentoSchema = new Schema<IMovimentoDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    codigoUnico: { type: String, required: true, trim: true },
    categoriaId: { type: Schema.Types.ObjectId, ref: 'Category' },
    categoriaNomeSnapshot: { type: String, trim: true },
    tipo: { type: String, required: true, enum: ['saida', 'retorno', 'ajuste', 'estorno'] },
    quantidade: { type: Number, required: true, min: [0.001, 'Quantidade deve ser maior que zero'] },
    quantidadeInicialSnapshot: { type: Number, required: true, min: [0.001, 'Quantidade inicial deve ser maior que zero'] },
    sinal: { type: String, required: true, enum: ['mais', 'menos'] },
    unidadeSnapshot: { type: String, required: true, trim: true },
    motivo: { type: String, trim: true, maxlength: 500 },
    movimentoOriginalId: { type: Schema.Types.ObjectId, ref: 'Movimento' },
    idempotenciaChave: { type: String, required: true, trim: true },
    criadoPor: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    versionKey: false,
  }
);

MovimentoSchema.index({ storeId: 1, idempotenciaChave: 1 }, { unique: true });
MovimentoSchema.index({ storeId: 1, batchId: 1, criadoEm: 1 });
MovimentoSchema.index({ storeId: 1, categoriaId: 1, batchId: 1 });

export const MovimentoModel = mongoose.model<IMovimentoDocument>('Movimento', MovimentoSchema);