import mongoose, { Schema, Document } from 'mongoose';
import type { ICategory } from '../types/category.types.js';

export interface ICategoryDocument extends ICategory, Document { }

const CategorySchema = new Schema<ICategoryDocument>(
  {
    storeId: {
      type: Schema.Types.ObjectId,
      ref: 'Store',
      required: [true, 'A loja da categoria é obrigatória'],
      index: true,
    },
    nome: {
      type: String,
      required: [true, 'O nome da categoria é obrigatório'],
      trim: true,
      maxlength: [255, 'O nome da categoria deve ter no máximo 255 caracteres'],
    },
    slug: {
      type: String,
      required: [true, 'O slug da categoria é obrigatório'],
      trim: true,
      lowercase: true,
      maxlength: [120, 'O slug da categoria deve ter no máximo 120 caracteres'],
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'O slug da categoria deve usar apenas letras minúsculas, números e hífens'],
    },
    antecedenciaPadraoDias: {
      type: Number,
      min: [1, 'A antecedência padrão deve ser maior que zero'],
      validate: {
        validator: Number.isInteger,
        message: 'A antecedência padrão deve ser um número inteiro de dias',
      },
    },
    ativo: {
      type: Boolean,
      required: true,
      default: true,
    },
    descricao: {
      type: String,
      trim: true,
      maxlength: [500, 'A descrição da categoria deve ter no máximo 500 caracteres'],
    },
    criadoPor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    atualizadoPor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: {
      createdAt: 'criadoEm',
      updatedAt: 'atualizadoEm',
    },
    versionKey: false,
  }
);

CategorySchema.index({ storeId: 1, slug: 1 }, { unique: true });
CategorySchema.index({ storeId: 1, ativo: 1, nome: 1 });

export const CategoryModel = mongoose.model<ICategoryDocument>('Category', CategorySchema);
