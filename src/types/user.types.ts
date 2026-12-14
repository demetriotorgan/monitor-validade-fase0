import mongoose from 'mongoose';

export type CargoUsuario = 'ADMIN' | 'SUPERVISOR' | 'OPERADOR';

export interface IUser {
  nome: string;
  email: string;
  senha: string;
  cargo: CargoUsuario;
  storeIds: mongoose.Types.ObjectId[];
  ativo: boolean;
  ultimoLogin: Date | null;
  criadoEm: Date;
  atualizadoEm: Date;
}