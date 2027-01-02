import { AcaoAlertaModel } from '../../models/AcaoAlerta.js';
import { BatchModel } from '../../models/Batch.js';
import { CategoryModel } from '../../models/Category.js';
import { ProductModel } from '../../models/Product.js';
import type { IAlerta } from '../../types/alerta.types.js';
import { calcularDerivados } from '../movimento/calcularDerivados.js';
import { calcularRiscoLote, type RiscoLote } from './cicloVidaAlerta.js';

export interface ContextoAlerta {
  riscoAtual: RiscoLote;
  codigoUnico: string;
  produtoNome: string;
  lote: string;
  validade: string;
  categoriaNome: string;
  quantidadeAtual: number;
  esperancaAcumulada: number;
  incerteza: number;
  responsavelId?: string;
}

export async function montarContextoAlerta(
  storeId: string,
  alerta: IAlerta,
): Promise<ContextoAlerta> {
  const batchId = alerta.batchId.toString();
  const lote = await BatchModel.findOne({ _id: batchId, storeId }).lean();
  const produto = lote
    ? await ProductModel.findById(lote.productId).select('nome categoriaId').lean()
    : null;
  const categoria = produto
    ? await CategoryModel.findById(produto.categoriaId).select('nome').lean()
    : null;
  const derivados = lote
    ? await calcularDerivados(storeId, batchId, lote.quantidadeRecebida)
    : null;
  const riscoAtual = (await calcularRiscoLote(storeId, batchId)) ?? {
    quantidadeRisco: 0,
    valorRisco: 0,
    periodo: alerta.periodoNascimento,
    diasRestantes: alerta.diasRestantesNascimento,
  };
  const ultimoAssumiu = await AcaoAlertaModel.findOne({
    storeId,
    alertaId: alerta._id,
    tipo: 'assumiu',
  })
    .sort({ criadoEm: -1 })
    .lean();

  return {
    riscoAtual,
    codigoUnico: lote?.codigoUnico ?? '',
    produtoNome: produto?.nome ?? '',
    lote: lote?.lote ?? '',
    validade: lote?.validade ?? '',
    categoriaNome: categoria?.nome ?? '',
    quantidadeAtual: derivados?.quantidadeAtual ?? 0,
    esperancaAcumulada: derivados?.esperancaAcumulada ?? 0,
    incerteza: derivados?.incerteza ?? 0,
    responsavelId: ultimoAssumiu?.criadoPor.toString(),
  };
}