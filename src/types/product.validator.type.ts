import mongoose from "mongoose";
import { ICodigoFornecedor } from "./product.types.js";
import { ErroCadastroProduct } from "../erros/product.erros.js";

export interface CriarProductInputValidado {
  storeId: string;
  categoriaId: string;
  nome: string;                 // já limpo
  unidadeControle: string;      // já normalizado (lowercase)
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  codigosFornecedor?: ICodigoFornecedor[];
  vidaUtilTipicaDias?: number;
  antecedenciaPadraoDias?: number;
  ativo?: boolean;
  origemCadastro?: string;
}

export type ResultadoValidacao<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroCadastroProduct };