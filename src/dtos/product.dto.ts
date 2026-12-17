import { ErroCadastroProduct } from '../erros/product.erros.js';
import type { ICodigoFornecedor } from '../types/product.types.js';

//------DTO Salvar Products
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
  criadoPor?: string;
  atualizadoPor?: string;
}

//------DTO Listar Products
export interface ListarProductQueryDTO {
  storeId?: unknown;
  busca?: unknown;
  codigoBarras?: unknown;
  codigoBalancaPlu?: unknown;
  categoriaId?: unknown;
  ativo?: unknown;
  pagina?: unknown;
  limite?: unknown;
}

export interface ListarProductInputValidado {
  storeId: string;
  busca?: string;
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  categoriaId?: string;
  ativo?: boolean | 'todos';
  pagina: number;
  limite: number;
}

export interface PaginacaoDTO {
  pagina: number;
  limite: number;
  total: number;
  totalPaginas: number;
  temAnterior: boolean;
  temProxima: boolean;
}

export interface ListarProductResponseDTO {
  dados: ProductListItemDTO[];
  paginacao: PaginacaoDTO;
}

export interface ProductListItemDTO {
  _id: string;
  storeId: string;
  categoriaId: string;
  categoriaNome: string;
  categoriaSlug: string;
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  nome: string;
  unidadeControle: string;
  codigosFornecedor: ICodigoFornecedor[];
  vidaUtilTipicaDias?: number;
  antecedenciaPadraoDias?: number;
  ativo: boolean;
  origemCadastro: string;
}

export interface ListarProductResponseDTO {
  dados: ProductListItemDTO[];
};

export type ResultadoValidacaoProduct<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroCadastroProduct };

//--------_DTOS de Edição
export interface AtualizarProductRequestDTO {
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
}

export interface AtualizarProductInputValidado {
  id: string;
  storeId: string;
  categoriaId?: string;
  codigoBarras?: string | null;
  codigoBalancaPlu?: string | null;
  nome?: string;
  unidadeControle?: string;
  codigosFornecedor?: ICodigoFornecedor[];
  vidaUtilTipicaDias?: number | null;
  antecedenciaPadraoDias?: number | null;
  ativo?: boolean;
}