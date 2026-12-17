import mongoose, { Schema } from 'mongoose';
import type { IReceivingImport } from '../types/receiving-import.types.js';

export interface IReceivingImportDocument
  extends Omit<IReceivingImport, 'criadoEm' | 'atualizadoEm'>,
    mongoose.Document {
  criadoEm: Date;
  atualizadoEm: Date;
}

const receivingImportSchema = new Schema<IReceivingImportDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    status: {
      type: String,
      enum: ['pendente', 'processando', 'concluida', 'erro'],
      required: true,
      default: 'pendente',
      index: true,
    },
    totalLinhas: { type: Number, required: true, default: 0 },
    linhaAtual: { type: Number, required: true, default: 0 },
    aceitos: { type: Number, required: true, default: 0 },
    rejeitados: { type: Number, required: true, default: 0 },
    percentual: { type: Number, required: true, default: 0 },
    linhas: { type: Schema.Types.Mixed, required: true, default: [] },
    erro: { type: String },
    criadoPor: { type: Schema.Types.ObjectId, ref: 'User' },
    atualizadoPor: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    versionKey: false,
  },
);

receivingImportSchema.index({ storeId: 1, criadoEm: -1 });

export const ReceivingImportModel =
  mongoose.models.ReceivingImport ||
  mongoose.model<IReceivingImportDocument>(
    'ReceivingImport',
    receivingImportSchema,
  );