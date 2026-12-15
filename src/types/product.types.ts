import type { Types } from 'mongoose';
import { IProductDocument } from '../models/Product.js';

export interface ICodigoFornecedor {
  fornecedor: string;
  cProd: string;
}

export interface IProduct {
  storeId: Types.ObjectId;
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  nome: string;
  categoriaId: Types.ObjectId;
  unidadeControle: string;
  codigosFornecedor: ICodigoFornecedor[];
  vidaUtilTipicaDias?: number;
  antecedenciaPadraoDias?: number;
  ativo: boolean;
  origemCadastro: string;
  criadoPor?: Types.ObjectId;
  atualizadoPor?: Types.ObjectId;
  criadoEm: Date;
  atualizadoEm: Date;  
}

export interface ICriarProduct {
  storeId: Types.ObjectId | string;
  codigoBarras?: string;
  codigoBalancaPlu?: string;
  nome: string;
  categoriaId: Types.ObjectId | string;
  unidadeControle: string;
  codigosFornecedor?: ICodigoFornecedor[];
  vidaUtilTipicaDias?: number;
  antecedenciaPadraoDias?: number;
  ativo?: boolean;
  origemCadastro?: string;
  criadoPor?: Types.ObjectId | string;
  atualizadoPor?: Types.ObjectId | string;
};

export type ProductComCategoriaResolvida = Omit<IProductDocument, 'categoriaId'> & {
  categoriaId: {
    _id: { toString(): string };
    nome: string;
    slug: string;
  };
};
