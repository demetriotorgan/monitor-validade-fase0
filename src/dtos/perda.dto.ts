export interface RegistrarPerdaRequestDTO {
  storeId?: unknown;
  codigoBarras?: unknown;
  codigoBalancaPlu?: unknown;
  codigoUnico?: unknown;
  quantidade?: unknown;
  valorUnitario?: unknown;
  motivo?: unknown;
  idempotenciaChave?: unknown;
}

export interface RegistrarPerdaInputValidado {
  storeId: string;
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  codigoUnico?: string;
  quantidade: number;
  valorUnitario?: number;
  motivo: string;
  idempotenciaChave: string;
}

export interface PerdaResponseDTO {
  _id: string;
  storeId: string;
  productId?: string;
  codigoBarras?: string;
  codigoBalancaPlu?: string
  batchId?: string;
  codigoUnico?: string;
  loteSnapshot?: string;
  validadeSnapshot?: string;
  categoriaId?: string;
  categoriaNomeSnapshot?: string;
  rastreada: boolean;
  dataPerda: string;
  quantidade: number;
  unidadeSnapshot: string;
  valorUnitarioSnapshot: number;
  valorPerda: number;
  motivo: string;
  tipo: string;
  sinal: string;
  perdaOriginalId?: string;
  idempotenciaChave: string;
  criadoPor?: string;
  criadoEm: string;
  atualizadoEm: string;
}