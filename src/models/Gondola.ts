import mongoose, { Schema, Document } from 'mongoose';
import type { IGondola } from '../types/gondola.types.js';

export interface IGondolaDocument extends IGondola, Document {}

const GondolaSchema = new Schema<IGondolaDocument>(
  {
    storeId: {
      type: Schema.Types.ObjectId,
      ref: 'Store',
      required: [true, 'A loja da gôndola é obrigatória'],
      index: true,
    },
    nome: {
      type: String,
      required: [true, 'O nome da gôndola é obrigatório'],
      trim: true,
      maxlength: [255, 'O nome da gôndola deve ter no máximo 255 caracteres'],
    },
    categoriaId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
    },
    ativo: {
      type: Boolean,
      required: true,
      default: true,
    },
    criadoPor: { type: Schema.Types.ObjectId, ref: 'User' },
    atualizadoPor: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    versionKey: false,
  }
);

GondolaSchema.index(
  { storeId: 1, nome: 1 },
  { unique: true, partialFilterExpression: { ativo: true } }
);
GondolaSchema.index({ storeId: 1, ativo: 1, nome: 1 });

export const GondolaModel = mongoose.model<IGondolaDocument>('Gondola', GondolaSchema);