import type { Types } from 'mongoose';

export type TipoPerda = 'perda' | 'estorno';

export interface IPerda {
  storeId: Types.ObjectId;
  productId?: Types.ObjectId;
  codigoBarras?: string;
  codigoBalancaPlu?: string
  batchId?: Types.ObjectId;
  codigoUnico?: string;
  loteSnapshot?: string;
  validadeSnapshot?: string;
  categoriaId?: Types.ObjectId;
  categoriaNomeSnapshot?: string;
  rastreada: boolean;
  dataPerda: string;
  quantidade: number;
  unidadeSnapshot: string;
  valorUnitarioSnapshot: number;
  valorPerda: number;
  motivo: string;
  tipo: TipoPerda;
  sinal: 'mais' | 'menos';
  perdaOriginalId?: Types.ObjectId;
  idempotenciaChave: string;
  criadoPor?: Types.ObjectId;
  criadoEm?: Date;
  atualizadoEm?: Date;
}