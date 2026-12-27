import { ContagemModel } from '../../models/Contagem.js';
import { MovimentoModel } from '../../models/Movimento.js';
import { PerdaModel } from '../../models/Perda.js';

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

  const perdas = await PerdaModel.find({ storeId, batchId, rastreada: true }).lean();
  let perdaAcumulada = 0;
  for (const perda of perdas) {
    perdaAcumulada += perda.sinal === 'menos' ? perda.quantidade : -perda.quantidade;
  }

  const ultimaContagem = await ContagemModel.findOne({ storeId, batchId }).sort({ criadoEm: -1 }).lean();
  let esperancaFinal = esperancaAcumulada;
  let perdaFinal = perdaAcumulada;
  let incertezaFinal = esperancaAcumulada - perdaAcumulada;
  if (ultimaContagem) {
    const saidasDepois = movimentos.filter((m) => m.criadoEm && m.criadoEm > ultimaContagem.criadoEm);
    const perdasDepois = perdas.filter((p) => p.criadoEm && p.criadoEm > ultimaContagem.criadoEm);
    esperancaFinal = ultimaContagem.quantidadeContada;
    for (const movimento of saidasDepois) {
      if (movimento.tipo === 'saida') esperancaFinal += movimento.quantidade;
      else if (movimento.tipo === 'retorno') esperancaFinal -= movimento.quantidade;
      else if (movimento.tipo === 'estorno') esperancaFinal += movimento.sinal === 'mais' ? -movimento.quantidade : movimento.quantidade;
    }
    perdaFinal = 0;
    for (const perda of perdasDepois) {
      perdaFinal += perda.sinal === 'menos' ? perda.quantidade : -perda.quantidade;
    }
      incertezaFinal = (esperancaFinal - ultimaContagem.quantidadeContada) - perdaFinal;
  }
  const incerteza = incertezaFinal;

  return {
    quantidadeAtual,
    esperancaAcumulada: esperancaFinal,
    perdaAcumulada: perdaFinal,
    incerteza,
    incertezaRelativa: quantidadeRecebida > 0 ? incerteza / quantidadeRecebida : 0,
    zeroEmEstoque: quantidadeAtual === 0,
  };
}