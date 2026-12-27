import type { Types } from 'mongoose';
import type { PeriodoLote } from '../services/periodo/periodo.js';

export type TipoContagem = 'recomendada' | 'intencional';

export interface IContagem {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  batchId: Types.ObjectId;
  codigoUnico: string;
  productId: Types.ObjectId;
  produtoNomeSnapshot: string;
  categoriaId: Types.ObjectId;
  categoriaNomeSnapshot: string;
  loteSnapshot: string;
  validadeSnapshot: string;
  tipo: TipoContagem;
  motivo?: string;
  quantidadeContada: number;
  unidadeSnapshot: string;
  esperancaAnteriorSnapshot: number;
  incertezaAnteriorSnapshot: number;
  divergencia: number;
  periodoSnapshot: PeriodoLote;
  idempotenciaChave: string;
  criadoPor: Types.ObjectId;
  criadoEm: Date;
  atualizadoEm: Date;
}