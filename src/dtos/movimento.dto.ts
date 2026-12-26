export interface RegistrarSaidaRequestDTO {
  storeId?: unknown;
  codigoUnico?: unknown;  
  quantidade?: unknown;
  idempotenciaChave?: unknown;
  confirmarDuplicidade?: unknown;
}

export interface RegistrarSaidaInputValidado {
  storeId: string;
  codigoUnico: string;  
  quantidade: number;
  idempotenciaChave: string;
  confirmarDuplicidade?: boolean;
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

export interface EstornarMovimentoRequestDTO {
  storeId?: unknown;
  movimentoId?: unknown;
  motivo?: unknown;
  idempotenciaChave?: unknown;
}

export interface EstornarMovimentoInputValidado {
  storeId: string;
  movimentoId: string;
  motivo: string;
  idempotenciaChave: string;
}

export interface AjustarEstoqueRequestDTO {
  storeId?: unknown;
  codigoUnico?: unknown;
  quantidade?: unknown;
  sinal?: unknown;
  motivo?: unknown;
  idempotenciaChave?: unknown;
}

export interface AjustarEstoqueInputValidado {
  storeId: string;
  codigoUnico: string;
  quantidade: number;
  sinal: 'mais' | 'menos';
  motivo: string;
  idempotenciaChave: string;
}