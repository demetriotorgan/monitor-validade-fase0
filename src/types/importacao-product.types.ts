import mongoose from 'mongoose';
import type { LinhaImportacaoResultadoDTO } from '../dtos/importacao-product.dto.js';

export type StatusImportacaoProduct =
  | 'pendente'
  | 'processando'
  | 'concluida'
  | 'erro';

export interface IImportacaoProduct {
  storeId: mongoose.Types.ObjectId;
  status: StatusImportacaoProduct;
  totalLinhas: number;
  linhaAtual: number;
  criados: number;
  jaExistentes: number;
  rejeitados: number;
  percentual: number;
  linhas: LinhaImportacaoResultadoDTO[];
  erro?: string;
  criadoEm: Date;
  atualizadoEm: Date;
  criadoPor?: mongoose.Types.ObjectId;
  atualizadoPor?: mongoose.Types.ObjectId;
}