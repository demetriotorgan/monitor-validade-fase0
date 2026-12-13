import type { ICodigoFornecedor } from '../types/product.types.js';

export interface SalvarProductRequestDTO {
  storeId?: unknown;
  categoriaId?: unknown;
  codigoBarras?: unknown;
  codigoBalancaPlu?: unknown;
  nome?: unknown;
  unidadeControle?: unknown;
  codigosFornecedor?: unknown;
  vidaUtilTipicaDias?: unknown;
  antecedenciaPadraoDias?: unknown;
  ativo?: unknown;
  origemCadastro?: unknown;
}

export interface ProductResponseDTO {
  _id: string;
  storeId: string;
  categoriaId: string;
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  nome: string;
  unidadeControle: string;
  codigosFornecedor: ICodigoFornecedor[];
  vidaUtilTipicaDias?: number;
  antecedenciaPadraoDias?: number;
  ativo: boolean;
  origemCadastro: string;
  criadoEm: string;
  atualizadoEm: string;
}
