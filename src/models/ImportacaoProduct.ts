import mongoose, { Schema } from 'mongoose';
import type { IImportacaoProduct } from '../types/importacao-product.types.js';

export interface IImportacaoProductDocument

  extends Omit<IImportacaoProduct, 'criadoEm' | 'atualizadoEm'>,
  mongoose.Document {
  criadoEm: Date;
  atualizadoEm: Date;
}

const importacaoProductSchema = new Schema<IImportacaoProductDocument>(
  {
    storeId: {
      type: Schema.Types.ObjectId,
      ref: 'Store',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pendente', 'processando', 'concluida', 'erro'],
      required: true,
      default: 'pendente',
      index: true,
    },
    criadoPor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    atualizadoPor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    totalLinhas: { type: Number, required: true, default: 0 },
    linhaAtual: { type: Number, required: true, default: 0 },
    criados: { type: Number, required: true, default: 0 },
    jaExistentes: { type: Number, required: true, default: 0 },
    rejeitados: { type: Number, required: true, default: 0 },
    percentual: { type: Number, required: true, default: 0 },
    linhas: { type: Schema.Types.Mixed, required: true, default: [] },
    erro: { type: String },
  },
  {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    versionKey: false,
  }
);

export const ImportacaoProductModel =
  mongoose.models.ImportacaoProduct ||
  mongoose.model<IImportacaoProductDocument>(
    'ImportacaoProduct',
    importacaoProductSchema
  );