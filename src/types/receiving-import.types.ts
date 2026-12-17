import type mongoose from 'mongoose';

export type StatusReceivingImport =
  | 'pendente'
  | 'processando'
  | 'concluida'
  | 'erro';

export interface ILinhaReceivingImport {
  linha: number;
  resultado: 'aceito' | 'rejeitado';
  motivo?: string;
  batchId?: string;
}

export interface IReceivingImport {
  storeId: mongoose.Types.ObjectId;
  status: StatusReceivingImport;
  totalLinhas: number;
  linhaAtual: number;
  aceitos: number;
  rejeitados: number;
  percentual: number;
  linhas: ILinhaReceivingImport[];
  erro?: string;
  criadoPor?: mongoose.Types.ObjectId;
  atualizadoPor?: mongoose.Types.ObjectId;
  criadoEm: Date;
  atualizadoEm: Date;
}