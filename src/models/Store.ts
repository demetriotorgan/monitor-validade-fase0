import mongoose, { Schema, Document } from 'mongoose';

export interface IStore {
  nome: string;
  slug: string;
  ativo: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface IStoreDocument extends IStore, Document {}

const StoreSchema = new Schema<IStoreDocument>(
  {
    nome: {
      type: String,
      required: [true, 'O nome da loja é obrigatório'],
      trim: true,
      maxlength: [255, 'O nome da loja deve ter no máximo 255 caracteres'],
    },
    slug: {
      type: String,
      required: [true, 'O slug da loja é obrigatório'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [120, 'O slug da loja deve ter no máximo 120 caracteres'],
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'O slug da loja deve usar apenas letras minúsculas, números e hífens'],
    },
    ativo: {
      type: Boolean,
      required: true,
      default: true,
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

export const StoreModel = mongoose.model<IStoreDocument>('Store', StoreSchema);
