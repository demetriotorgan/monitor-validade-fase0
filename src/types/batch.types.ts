import type mongoose from 'mongoose';

export type OrigemLote = 'fornecedor' | 'producao_loja';
export type OrigemCampoLote =
  | 'planilha'
  | 'embalagem'
  | 'digitacao'
  | 'camera'
  | 'etiqueta'
  | 'producao_loja';
export type AntecedenciaOrigem = 'produto' | 'categoria' | 'ajuste_manual';

export interface ICustoBatch {
  custoUnitarioSnapshot: number;
  valorLote: number;
  origem: OrigemCampoLote;
}

export interface IBatch {
  storeId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  lote: string;
  codigoUnico: string;
  validade: string;
  quantidadeRecebida: number;
  unidadeControleSnapshot: string;
  origemLote: OrigemLote;
  origens: {
    lote: OrigemCampoLote;
    validade: OrigemCampoLote;
    quantidade: OrigemCampoLote;
    custo: OrigemCampoLote;
  };
  custo: ICustoBatch;
  antecedenciaDiasSnapshot: number;
  antecedenciaOrigem: AntecedenciaOrigem;
  receivingImportId?: mongoose.Types.ObjectId;
  linhaOrigem?: number;
  ativo: boolean;
  criadoPor?: mongoose.Types.ObjectId;
  atualizadoPor?: mongoose.Types.ObjectId;
  criadoEm: Date;
  atualizadoEm: Date;
}