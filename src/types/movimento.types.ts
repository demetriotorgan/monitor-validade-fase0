import type { Types } from 'mongoose';

export type TipoMovimento = 'saida' | 'retorno' | 'ajuste' | 'estorno';

export interface IMovimento {
  storeId: Types.ObjectId;
  batchId: Types.ObjectId;
  codigoUnico: string;
  categoriaId?: Types.ObjectId;
  categoriaNomeSnapshot?: string;
  tipo: TipoMovimento;
  quantidade: number;
  quantidadeInicialSnapshot: number;
  sinal: 'mais' | 'menos';
  unidadeSnapshot: string;
  motivo?: string;
  movimentoOriginalId?: Types.ObjectId;
  idempotenciaChave: string;
  criadoPor?: Types.ObjectId;
  criadoEm?: Date;
  atualizadoEm?: Date;
}

export interface ICriarMovimento {
  storeId: Types.ObjectId | string;
  batchId: Types.ObjectId | string;
  codigoUnico: string;
  categoriaId?: Types.ObjectId | string;
  categoriaNomeSnapshot?: string;
  tipo: TipoMovimento;
  quantidade: number;
  quantidadeInicialSnapshot: number;
  sinal: 'mais' | 'menos';
  unidadeSnapshot: string;
  motivo?: string;
  movimentoOriginalId?: Types.ObjectId | string;
  idempotenciaChave: string;
}