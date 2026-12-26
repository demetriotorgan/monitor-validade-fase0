import type { ConsultarDerivadosInputValidado } from '../../dtos/movimento.dto.js';
import { ErroMovimento } from '../../erros/movimento.erros.js';
import { BatchModel } from '../../models/Batch.js';
import { ProductModel } from '../../models/Product.js';
import { periodoDoLote } from '../periodo/periodo.js';
import { calcularDerivados } from './calcularDerivados.js';

export async function consultarDerivados(dados: ConsultarDerivadosInputValidado) {
  const lote = await BatchModel.findOne({
    storeId: dados.storeId,
    codigoUnico: dados.codigoUnico,
    ativo: true,
  }).lean();
  if (!lote) {
    throw new ErroMovimento('Lote não encontrado ou excluído para este código único', 404, 'MOVIMENTO_LOTE_NAO_ENCONTRADO');
  }
  const produto = await ProductModel.findById(lote.productId).select('nome categoriaId').lean();

  const derivados = await calcularDerivados(dados.storeId, lote._id.toString(), lote.quantidadeRecebida);
  return {
    batchId: lote._id.toString(),
    codigoUnico: lote.codigoUnico,
    lote: lote.lote,
    produtoNome: produto?.nome ?? '',
    validade: lote.validade,
    quantidadeRecebida: lote.quantidadeRecebida,
    categoriaId: produto?.categoriaId?.toString() ?? null,
    unidadeSnapshot: lote.unidadeControleSnapshot,
    ...periodoDoLote(lote.validade, lote.antecedenciaDiasSnapshot),
    ...derivados,
  };
}