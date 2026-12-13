export interface CriarStoreRequestDTO {
  nome?: unknown;
  slug?: unknown;
  ativo?: unknown;
}

export interface CriarStoreInputValidado {
  nome: string;
  slug: string;
  ativo?: boolean;
}

export interface StoreResponseDTO {
  _id: string;
  nome: string;
  slug: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}