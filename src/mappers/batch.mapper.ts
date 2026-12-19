import type { IBatchDocument } from '../models/Batch.js';
import type { BatchResponseDTO } from '../dtos/recebimento.dto.js';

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
}