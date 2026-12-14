import type { CargoUsuario } from '../types/user.types.js';

export interface LoginRequestDTO {
  email?: unknown;
  senha?: unknown;
}

export interface LoginInputValidado {
  email: string;
  senha: string;
}

export interface CriarUsuarioRequestDTO {
  nome?: unknown;
  email?: unknown;
  senha?: unknown;
  cargo?: unknown;
  storeIds?: unknown;
}

export interface CriarUsuarioInputValidado {
  nome: string;
  email: string;
  senha: string;
  cargo: CargoUsuario;
  storeIds: string[];
}

export interface UsuarioResponseDTO {
  _id: string;
  nome: string;
  email: string;
  cargo: CargoUsuario;
  storeIds: string[];
  ativo: boolean;
  ultimoLogin: string | null;
  criadoEm: string;
  atualizadoEm: string;
}

export interface LoginResponseDTO {
  token: string;
  usuario: UsuarioResponseDTO;
}