import mongoose, { Schema, Document } from 'mongoose';
import type { IPerda } from '../types/perda.types.js';

export interface IPerdaDocument extends IPerda, Document {}

const PerdaSchema = new Schema<IPerdaDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', index: true },
    codigoBarras: { type: String, trim: true },
    codigoBalancaPlu: { type: String, trim: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', index: true },
    codigoUnico: { type: String, trim: true },
    loteSnapshot: { type: String, trim: true },
    validadeSnapshot: { type: String, trim: true },
    categoriaId: { type: Schema.Types.ObjectId, ref: 'Category' },
    categoriaNomeSnapshot: { type: String, trim: true },
    rastreada: { type: Boolean, required: true },
    dataPerda: { type: String, required: true, trim: true },
    quantidade: { type: Number, required: true, min: [0.001, 'Quantidade deve ser maior que zero'] },
    unidadeSnapshot: { type: String, required: true, trim: true },
    valorUnitarioSnapshot: { type: Number, required: true, min: 0 },
    valorPerda: { type: Number, required: true, min: 0 },
    motivo: { type: String, required: true, trim: true, maxlength: 500 },
    tipo: { type: String, required: true, enum: ['perda', 'estorno'] },
    sinal: { type: String, required: true, enum: ['mais', 'menos'] },
    perdaOriginalId: { type: Schema.Types.ObjectId, ref: 'Perda' },
    idempotenciaChave: { type: String, required: true, trim: true },
    criadoPor: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    versionKey: false,
  }
);

PerdaSchema.index({ storeId: 1, idempotenciaChave: 1 }, { unique: true });
PerdaSchema.index({ storeId: 1, batchId: 1, criadoEm: 1 });
PerdaSchema.index({ storeId: 1, rastreada: 1, dataPerda: 1 });

export const PerdaModel = mongoose.model<IPerdaDocument>('Perda', PerdaSchema);