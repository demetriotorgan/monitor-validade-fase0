import type { Types } from 'mongoose';

export interface ICategory {
  storeId: Types.ObjectId;
  nome: string;
  slug: string;
  antecedenciaPadraoDias?: number;
  ativo: boolean;
  descricao?: string;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface ICriarCategory {
  storeId: Types.ObjectId | string;
  nome: string;
  slug: string;
  antecedenciaPadraoDias?: number;
  ativo?: boolean;
  descricao?: string;
}
