import type { ProductResponseDTO } from './product.dto.js';

export interface LinhaImportacaoProductRequestDTO {
  nome?: unknown;
  categoriaSlug?: unknown;
  unidadeControle?: unknown;
  codigoBarras?: unknown;
  codigoBalancaPlu?: unknown;
  vidaUtilTipicaDias?: unknown;
  antecedenciaPadraoDias?: unknown;
  cProdFornecedor?: unknown;
  nomeFornecedor?: unknown;
}

export interface ImportarProductsRequestDTO {
  storeId?: unknown;
  linhas?: unknown;
}

export interface LinhaImportacaoProductValidada {
  linha: number;
  nome: string;
  categoriaSlug: string;
  unidadeControle: string;
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  vidaUtilTipicaDias?: number;
  antecedenciaPadraoDias?: number;
  cProdFornecedor?: string;
  nomeFornecedor?: string;
}

export interface ImportarProductsInputValidado {
  storeId: string;
  linhas: LinhaImportacaoProductRequestDTO[];
}

export type ResultadoLinhaImportacao =
  | 'criado'
  | 'ja_existente'
  | 'rejeitado';

export interface LinhaImportacaoResultadoDTO {
  linha: number;
  nome?: string;
  resultado: ResultadoLinhaImportacao;
  motivo?: string;
  produto?: ProductResponseDTO;
}

export interface ImportarProductsResponseDTO {
  totalLinhas: number;
  criados: number;
  jaExistentes: number;
  rejeitados: number;
  linhas: LinhaImportacaoResultadoDTO[];
}