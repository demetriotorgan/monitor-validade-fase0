import type { PeriodoLote } from '../services/periodo/periodo.js';
import type { TipoContagem } from '../types/contagem.types.js';

export interface RegistrarContagemRequestDTO {
  storeId?: unknown;
  codigoUnico?: unknown;
  tipo?: unknown;
  motivo?: unknown;
  quantidadeContada?: unknown;
  confirmarAcimaPossivel?: unknown;
  idempotenciaChave?: unknown;
}

export interface RegistrarContagemInputValidado {
  storeId: string;
  codigoUnico: string;
  tipo: TipoContagem;
  motivo?: string;
  quantidadeContada: number;
  confirmarAcimaPossivel?: boolean;
  idempotenciaChave: string;
}

export interface ContagemResponseDTO {
  _id: string;
  storeId: string;
  batchId: string;
  codigoUnico: string;
  produtoNomeSnapshot: string;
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
  criadoPor: string;
  criadoEm: Date;
}