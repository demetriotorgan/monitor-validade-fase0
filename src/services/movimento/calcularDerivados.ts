import { MovimentoModel } from '../../models/Movimento.js';

export interface DerivadosLote {
  quantidadeAtual: number;
  esperancaAcumulada: number;
  perdaAcumulada: number;
  incerteza: number;
  incertezaRelativa: number;
  zeroEmEstoque: boolean;
}

export async function calcularDerivados(
  storeId: string,
  batchId: string,
  quantidadeRecebida: number
): Promise<DerivadosLote> {
  const movimentos = await MovimentoModel.find({ storeId, batchId }).sort({ criadoEm: 1 }).lean();

  let quantidadeAtual = quantidadeRecebida;
  let esperancaAcumulada = 0;

  for (const movimento of movimentos) {
    if (movimento.tipo === 'saida') {
      quantidadeAtual -= movimento.quantidade;
      esperancaAcumulada += movimento.quantidade;
    } else if (movimento.tipo === 'retorno') {
      quantidadeAtual += movimento.quantidade;
      esperancaAcumulada -= movimento.quantidade;
    } else if (movimento.tipo === 'estorno') {
      quantidadeAtual += movimento.sinal === 'mais' ? movimento.quantidade : -movimento.quantidade;
      esperancaAcumulada += movimento.sinal === 'mais' ? -movimento.quantidade : movimento.quantidade;
    } else {
      quantidadeAtual += movimento.sinal === 'mais' ? movimento.quantidade : -movimento.quantidade;
    }
  }

  const perdaAcumulada = 0;
  const incerteza = esperancaAcumulada - perdaAcumulada;

  return {
    quantidadeAtual,
    esperancaAcumulada,
    perdaAcumulada,
    incerteza,
    incertezaRelativa: quantidadeRecebida > 0 ? incerteza / quantidadeRecebida : 0,
    zeroEmEstoque: quantidadeAtual === 0,
  };
}