import type {
  AntecedenciaOrigem,
  OrigemCampoLote,
  OrigemLote,
} from '../types/batch.types.js';
import type { StatusReceivingImport } from '../types/receiving-import.types.js';

export interface LinhaRecebimentoDTO {
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  lote: string;
  validade: string; // AAAA-MM-DD, já normalizada
  quantidade: number;
  custoUnitario: number;
  valorLote: number;
}

export interface BatchResponseDTO {
  _id: string;
  storeId: string;
  productId: string;
  lote: string;
  codigoUnico: string;
  validade: string;
  quantidadeRecebida: number;
  unidadeControleSnapshot: string;
  origemLote: OrigemLote;
  custoUnitarioSnapshot: number;
  valorLote: number;
  antecedenciaDiasSnapshot: number;
  antecedenciaOrigem: AntecedenciaOrigem;
  ativo: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
  origens: {
  lote: OrigemCampoLote;
  validade: OrigemCampoLote;
  quantidade: OrigemCampoLote;
  custo: OrigemCampoLote;
};
criadoPor?: string;
atualizadoPor?: string;
}

export interface ReceivingImportCriadaDTO {
  importacaoId: string;
  status: StatusReceivingImport;
  totalLinhas: number;
}

export interface ReceivingImportStatusDTO {
  importacaoId: string;
  storeId: string;
  status: StatusReceivingImport;
  totalLinhas: number;
  linhaAtual: number;
  aceitos: number;
  rejeitados: number;
  percentual: number;
  erro?: string;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface LinhaReceivingImportDTO {
  linha: number;
  resultado: 'aceito' | 'rejeitado';
  motivo?: string;
  batchId?: string;
}

export interface ReceivingImportRelatorioDTO
  extends ReceivingImportStatusDTO {
  linhas: LinhaReceivingImportDTO[];
}

export type { OrigemCampoLote };

export interface RecebimentoManualDTO {
  storeId: string;
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  origemLote: 'fornecedor' | 'producao_loja';
  lote: string;
  validade: string; // DD/MM/AAAA na entrada
  quantidade: number;
  valorUnitario: number; // custo do fornecedor ou preço da etiqueta
}

export interface BatchListagemDTO extends BatchResponseDTO {
  produtoNome: string;
  produtoCodigoBarras?: string;
  produtoCodigoBalancaPlu?: string;
}