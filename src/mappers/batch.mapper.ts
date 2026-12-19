import type { IBatchDocument } from '../models/Batch.js';
import type { BatchListagemDTO, BatchResponseDTO } from '../dtos/recebimento.dto.js';

export function mapearParaBatchResponseDTO(
  batch: IBatchDocument,
): BatchResponseDTO {
  return {
    _id: batch._id.toString(),
    storeId: batch.storeId.toString(),
    productId: batch.productId.toString(),
    lote: batch.lote,
    codigoUnico: batch.codigoUnico,
    validade: batch.validade,
    quantidadeRecebida: batch.quantidadeRecebida,
    unidadeControleSnapshot: batch.unidadeControleSnapshot,
    origemLote: batch.origemLote,
    custoUnitarioSnapshot: batch.custo.custoUnitarioSnapshot,
    valorLote: batch.custo.valorLote,
    antecedenciaDiasSnapshot: batch.antecedenciaDiasSnapshot,
    antecedenciaOrigem: batch.antecedenciaOrigem,
    ativo: batch.ativo,
    criadoEm: batch.criadoEm,
    atualizadoEm: batch.atualizadoEm,
    origens: batch.origens,
    criadoPor: batch.criadoPor?.toString(),
    atualizadoPor: batch.atualizadoPor?.toString(),
  };
};

export function mapearParaBatchListagemDTO(
  batch: IBatchDocument,
): BatchListagemDTO {
  const produto = batch.productId as unknown as {
    _id: { toString(): string };
    nome: string;
    codigoBarras?: string;
    codigoBalancaPlu?: string;
  };

  return {
    ...mapearParaBatchResponseDTO({
      ...batch.toObject(),
      productId: produto._id,
    } as IBatchDocument),
    produtoNome: produto.nome,
    produtoCodigoBarras: produto.codigoBarras,
    produtoCodigoBalancaPlu: produto.codigoBalancaPlu,
  };
}