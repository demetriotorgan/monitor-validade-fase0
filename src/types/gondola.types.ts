import type { Types } from 'mongoose';

export interface IGondola {
  storeId: Types.ObjectId;
  nome: string;
  categoriaId?: Types.ObjectId;
  ativo: boolean;
  criadoPor?: Types.ObjectId;
  atualizadoPor?: Types.ObjectId;
  criadoEm?: Date;
  atualizadoEm?: Date;
};

export interface ICriarGondola {
  storeId: Types.ObjectId | string;
  nome: string;
  categoriaId?: Types.ObjectId | string;
  ativo?: boolean;
}