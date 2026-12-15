
//-----------Salvar Categorys DTO
export interface SalvarCategoryRequestDTO {
  storeId?: unknown;
  nome?: unknown;
  slug?: unknown;
  antecedenciaPadraoDias?: unknown;
  ativo?: unknown;
  descricao?: unknown;
}

export interface SalvarCategoryInputValidado {
  storeId: string;
  nome: string;
  slug: string;
  antecedenciaPadraoDias?: number;
  ativo?: boolean;
  descricao?: string;
}

export interface CategoryResponseDTO {
  _id: string;
  storeId: string;
  nome: string;
  slug: string;
  antecedenciaPadraoDias?: number;
  ativo: boolean;
  descricao?: string;
  criadoEm: string;
  atualizadoEm: string;
  criadoPor?: string;
  atualizadoPor?: string;
}

//-----Listar Category DTO

export interface ListarCategoryQueryDTO {
  storeId?: unknown;
  ativo?: unknown;
  busca?: unknown;
}

export interface ListarCategoryInputValidado {
  storeId: string;
  ativo?: boolean;
  busca?: string;
}

export interface CategoryListItemDTO {
  _id: string;
  storeId: string;
  nome: string;
  slug: string;
  antecedenciaPadraoDias?: number;
  ativo: boolean;
  descricao?: string;
}

export interface ListarCategoryResponseDTO {
  dados: CategoryListItemDTO[];
}