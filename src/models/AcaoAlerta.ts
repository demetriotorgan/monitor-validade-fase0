import mongoose, { Schema } from 'mongoose';
import type { IAcaoAlerta } from '../types/alerta.types.js';

const acaoAlertaSchema = new Schema<IAcaoAlerta>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true },
    alertaId: { type: Schema.Types.ObjectId, ref: 'Alerta', required: true },
    tipo: {
      type: String,
      enum: ['assumiu', 'remarcacao', 'exposicao', 'contagem', 'perda', 'observacao'],
      required: true,
    },
    quantidadeAfetada: { type: Number, min: 0 },
    precoAntes: { type: Number, min: 0 },
    precoDepois: { type: Number, min: 0 },
    contagemId: { type: Schema.Types.ObjectId, ref: 'Contagem' },
    perdaId: { type: Schema.Types.ObjectId, ref: 'Perda' },
    observacao: { type: String, trim: true },
    idempotenciaChave: { type: String, required: true, trim: true },
    criadoPor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' }, versionKey: false },
);

acaoAlertaSchema.index({ storeId: 1, idempotenciaChave: 1 }, { unique: true });
acaoAlertaSchema.index({ storeId: 1, alertaId: 1, criadoEm: 1 });

export const AcaoAlertaModel = mongoose.model<IAcaoAlerta>('AcaoAlerta', acaoAlertaSchema);