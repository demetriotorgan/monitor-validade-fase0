import type { PeriodoLote } from '../services/periodo/periodo.js';
import type { DesfechoAlerta, FaseAlerta, TipoAcaoAlerta } from '../types/alerta.types.js';


export interface AlertaResponseDTO {
  _id: string;
  storeId: string;
  batchId: string;
  codigoUnico: string;
  produtoNome: string;
  lote: string;
  validade: string;
  categoriaNome: string;
  quantidadeAtual: number;
  esperancaAcumulada: number;
  incerteza: number;
  responsavelId?: string;
  alertaAnteriorId?: string;
  fase: FaseAlerta;
  periodoNascimento: PeriodoLote;
  diasRestantesNascimento: number;
  quantidadeRiscoNascimento: number;
  valorRiscoNascimento: number;
  quantidadeRiscoAtual: number;
  valorRiscoAtual: number;
  periodoAtual: PeriodoLote;
  diasRestantesAtual: number;
  encerramento?: {
    desfecho: DesfechoAlerta;
    observacao?: string;
    encerradoPor: string;
    encerradoEm: Date;
    quantidadeRiscoSnapshot: number;
    valorRiscoSnapshot: number;
  };
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface RegistrarAcaoAlertaRequestDTO {
  storeId?: unknown;
  alertaId?: unknown;
  tipo?: unknown;
  quantidadeAfetada?: unknown;
  precoAntes?: unknown;
  precoDepois?: unknown;
  contagemId?: unknown;
  perdaId?: unknown;
  observacao?: unknown;
  idempotenciaChave?: unknown;
}

export interface RegistrarAcaoAlertaInputValidado {
  storeId: string;
  alertaId: string;
  tipo: TipoAcaoAlerta;
  quantidadeAfetada?: number;
  precoAntes?: number;
  precoDepois?: number;
  contagemId?: string;
  perdaId?: string;
  observacao?: string;
  idempotenciaChave: string;
}

export interface EncerrarAlertaRequestDTO {
  storeId?: unknown;
  alertaId?: unknown;
  desfecho?: unknown;
  observacao?: unknown;
}

export interface EncerrarAlertaInputValidado {
  storeId: string;
  alertaId: string;
  desfecho: DesfechoAlerta;
  observacao?: string;
}

export interface AcaoAlertaResponseDTO {
  _id: string;
  storeId: string;
  alertaId: string;
  tipo: TipoAcaoAlerta;
  quantidadeAfetada?: number;
  precoAntes?: number;
  precoDepois?: number;
  contagemId?: string;
  perdaId?: string;
  observacao?: string;
  criadoPor: string;
  criadoEm: Date;
}

export interface AlertaDetalheResponseDTO extends AlertaResponseDTO {
  acoes: AcaoAlertaResponseDTO[];
}