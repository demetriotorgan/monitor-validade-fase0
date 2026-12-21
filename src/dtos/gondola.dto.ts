export interface SalvarGondolaRequestDTO {
  storeId?: unknown; nome?: unknown; categoriaId?: unknown; ativo?: unknown;
}
export interface SalvarGondolaInputValidado {
  storeId: string; nome: string; categoriaId?: string; ativo?: boolean;
}
export interface GondolaResponseDTO {
  _id: string; storeId: string; nome: string; categoriaId?: string;
  ativo: boolean; criadoEm: string; atualizadoEm: string;
  criadoPor?: string; atualizadoPor?: string;
}
export interface ListarGondolaQueryDTO {
  storeId?: unknown; ativo?: unknown; busca?: unknown;
}
export interface ListarGondolaInputValidado {
  storeId: string; ativo?: boolean; busca?: string;
}
export interface GondolaListItemDTO {
  _id: string; storeId: string; nome: string; categoriaId?: string; ativo: boolean;
}