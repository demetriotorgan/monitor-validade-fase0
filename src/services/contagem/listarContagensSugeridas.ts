import { BatchModel } from '../../models/Batch.js';
import { CategoryModel } from '../../models/Category.js';
import { ContagemModel } from '../../models/Contagem.js';
import { MovimentoModel } from '../../models/Movimento.js';
import { PerdaModel } from '../../models/Perda.js';
import { ProductModel } from '../../models/Product.js';
import { calcularDerivados } from '../movimento/calcularDerivados.js';
import { periodoDoLote } from '../periodo/periodo.js';

export async function listarContagensSugeridas(storeId: string) {
  const lotes = await BatchModel.find({ storeId, ativo: true }).lean();
  const sugeridas = [];

  for (const lote of lotes) {
    const { periodo, diasRestantes } = periodoDoLote(lote.validade, lote.antecedenciaDiasSnapshot);
    if (periodo !== 'alerta' && periodo !== 'vence-hoje') continue;

    const derivados = await calcularDerivados(storeId, lote._id.toString(), lote.quantidadeRecebida);
    if (periodo === 'alerta' && derivados.incerteza <= 0) continue;

    const ultimaContagem = await ContagemModel.findOne({ storeId, batchId: lote._id }).sort({ criadoEm: -1 }).lean();
    let status: 'aberta' | 'realizada' = 'aberta';
    if (ultimaContagem) {
      const movimentoDepois = await MovimentoModel.exists({ storeId, batchId: lote._id, criadoEm: { $gt: ultimaContagem.criadoEm } });
      const perdaDepois = await PerdaModel.exists({ storeId, batchId: lote._id, criadoEm: { $gt: ultimaContagem.criadoEm } });
      const virouVenceHoje = periodo === 'vence-hoje' && ultimaContagem.periodoSnapshot !== 'vence-hoje';
      if (!movimentoDepois && !perdaDepois && !virouVenceHoje) status = 'realizada';
      else if (derivados.incertezaRelativa <= 0.1 && periodo !== 'vence-hoje') status = 'realizada';
    }

    const produto = await ProductModel.findById(lote.productId).select('nome categoriaId').lean();
    const categoria = produto ? await CategoryModel.findById(produto.categoriaId).select('nome').lean() : null;

    sugeridas.push({
      batchId: lote._id.toString(),
      codigoUnico: lote.codigoUnico,
      produtoNome: produto?.nome ?? '',
      validade: lote.validade,
      categoriaNome: categoria?.nome ?? '',
      lote: lote.lote,
      periodo,
      diasRestantes,
      esperancaAcumulada: derivados.esperancaAcumulada,
      incerteza: derivados.incerteza,
      incertezaRelativa: derivados.incertezaRelativa,
      valorEmRisco: derivados.incerteza * lote.custo.custoUnitarioSnapshot,
      status,
    });
  }

  return sugeridas.sort((a, b) => b.valorEmRisco - a.valorEmRisco);
}