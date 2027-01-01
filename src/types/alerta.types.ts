import type { Types } from 'mongoose';
import type { PeriodoLote } from '../services/periodo/periodo.js';

export type FaseAlerta = 'emitido' | 'em-acao' | 'encerrado';

export type TipoAcaoAlerta =
  | 'assumiu'
  | 'remarcacao'
  | 'exposicao'
  | 'contagem'
  | 'perda'
  | 'observacao';

export type DesfechoAlerta =
  | 'vendido-ou-esgotado'
  | 'perda'
  | 'vencido'
  | 'recolhido-fornecedor'
  | 'outro';

export interface IEncerramentoAlerta {
  desfecho: DesfechoAlerta;
  observacao?: string;
  encerradoPor: Types.ObjectId;
  encerradoEm: Date;
  quantidadeRiscoSnapshot: number;
  valorRiscoSnapshot: number;
}

export interface IAlerta {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  batchId: Types.ObjectId;
  alertaAnteriorId?: Types.ObjectId;
  fase: FaseAlerta;
  periodoNascimento: PeriodoLote;
  diasRestantesNascimento: number;
  quantidadeRiscoNascimento: number;
  valorRiscoNascimento: number;
  encerramento?: IEncerramentoAlerta;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface IAcaoAlerta {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  alertaId: Types.ObjectId;
  tipo: TipoAcaoAlerta;
  quantidadeAfetada?: number;
  precoAntes?: number;
  precoDepois?: number;
  contagemId?: Types.ObjectId;
  perdaId?: Types.ObjectId;
  observacao?: string;
  idempotenciaChave: string;
  criadoPor: Types.ObjectId;
  criadoEm: Date;
  atualizadoEm: Date;
}