import bcrypt from 'bcrypt';
import mongoose, { Schema } from 'mongoose';
import type { IUser } from '../types/user.types.js';

export interface IUserDocument
  extends Omit<IUser, 'criadoEm' | 'atualizadoEm'>,
    mongoose.Document {
  criadoEm: Date;
  atualizadoEm: Date;
  compararSenha(senhaInformada: string): Promise<boolean>;
}

const userSchema = new Schema<IUserDocument>(
  {
    nome: {
      type: String,
      required: [true, 'O nome é obrigatório'],
      trim: true,
      minlength: 3,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'O email é obrigatório'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'E-mail inválido'],
    },
    senha: {
      type: String,
      required: [true, 'A senha é obrigatória'],
      minlength: 6,
      select: false,
    },
    cargo: {
      type: String,
      enum: ['ADMIN', 'SUPERVISOR', 'OPERADOR'],
      required: true,
      default: 'OPERADOR',
    },
    storeIds: {
      type: [Schema.Types.ObjectId],
      ref: 'Store',
      required: true,
      default: [],
    },
    ativo: {
      type: Boolean,
      required: true,
      default: true,
    },
    ultimoLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    versionKey: false,
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('senha')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.senha = await bcrypt.hash(this.senha, salt);
});

userSchema.methods.compararSenha = async function (
  senhaInformada: string
): Promise<boolean> {
  return bcrypt.compare(senhaInformada, this.senha);
};

export const UserModel =
  mongoose.models.User ||
  mongoose.model<IUserDocument>('User', userSchema);