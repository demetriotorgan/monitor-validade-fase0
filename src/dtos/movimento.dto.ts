export interface RegistrarSaidaRequestDTO {
  storeId?: unknown;
  codigoUnico?: unknown;  
  quantidade?: unknown;
  idempotenciaChave?: unknown;
}

export interface RegistrarSaidaInputValidado {
  storeId: string;
  codigoUnico: string;  
  quantidade: number;
  idempotenciaChave: string;
}

export interface MovimentoResponseDTO {
  _id: string;
  storeId: string;
  batchId: string;
  codigoUnico: string;
  categoriaId?: string;
  categoriaNomeSnapshot?: string;
  tipo: string;
  quantidade: number;
  quantidadeInicialSnapshot: number;
  sinal: string;
  unidadeSnapshot: string;
  motivo?: string;
  movimentoOriginalId?: string;
  idempotenciaChave: string;
  criadoPor?: string;
  criadoEm: string;
  atualizadoEm: string;
};

export interface ConsultarDerivadosQueryDTO {
  storeId?: unknown;
  codigoUnico?: unknown;
}

export interface ConsultarDerivadosInputValidado {
  storeId: string;
  codigoUnico: string;
}