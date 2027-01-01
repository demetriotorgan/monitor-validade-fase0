import type { PeriodoLote } from '../services/periodo/periodo.js';
import type { DesfechoAlerta, FaseAlerta } from '../types/alerta.types.js';

export interface AlertaResponseDTO {
  _id: string;
  storeId: string;
  batchId: string;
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