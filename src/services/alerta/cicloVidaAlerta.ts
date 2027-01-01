import { ErroAlerta, traduzirErroAlerta } from '../../erros/alerta.erros.js';
import { AlertaModel } from '../../models/Alerta.js';
import { BatchModel } from '../../models/Batch.js';
import { calcularDerivados } from '../movimento/calcularDerivados.js';
import { periodoDoLote } from '../periodo/periodo.js';

export interface RiscoLote {
  quantidadeRisco: number;
  valorRisco: number;
  periodo: 'espera' | 'alerta' | 'vence-hoje' | 'vencido';
  diasRestantes: number;
}

export async function calcularRiscoLote(
  storeId: string,
  batchId: string,
): Promise<RiscoLote | null> {
  const lote = await BatchModel.findOne({ _id: batchId, storeId, ativo: true }).lean();
  if (!lote) return null;

  const derivados = await calcularDerivados(storeId, batchId, lote.quantidadeRecebida);
  const esperancaLiquida = Math.max(
    derivados.esperancaAcumulada - derivados.perdaAcumulada,
    0,
  );
  const quantidadeRisco = derivados.quantidadeAtual + esperancaLiquida;
  const { periodo, diasRestantes } = periodoDoLote(
    lote.validade,
    lote.antecedenciaDiasSnapshot,
  );

  return {
    quantidadeRisco,
    valorRisco: quantidadeRisco * lote.custo.custoUnitarioSnapshot,
    periodo,
    diasRestantes,
  };
}

export async function emitirAlertaDoLote(storeId: string, batchId: string) {
  const ativo = await AlertaModel.findOne({
    storeId,
    batchId,
    fase: { $in: ['emitido', 'em-acao'] },
  });
  if (ativo) return ativo;

  const risco = await calcularRiscoLote(storeId, batchId);
  if (!risco) return null;
  if (risco.periodo !== 'alerta' && risco.periodo !== 'vence-hoje') return null;
  if (risco.quantidadeRisco <= 0) return null;

  const anterior = await AlertaModel.findOne({ storeId, batchId, fase: 'encerrado' })
    .sort({ atualizadoEm: -1 })
    .lean();

  try {
    return await AlertaModel.create({
      storeId,
      batchId,
      alertaAnteriorId: anterior?._id,
      fase: 'emitido',
      periodoNascimento: risco.periodo,
      diasRestantesNascimento: risco.diasRestantes,
      quantidadeRiscoNascimento: risco.quantidadeRisco,
      valorRiscoNascimento: risco.valorRisco,
    });
  } catch (error) {
    const traduzido = traduzirErroAlerta(error);
    if (traduzido instanceof ErroAlerta && traduzido.codigo === 'ALERTA_ATIVO_DUPLICADO') {
      return AlertaModel.findOne({
        storeId,
        batchId,
        fase: { $in: ['emitido', 'em-acao'] },
      });
    }
    throw traduzido;
  }
}

export async function emitirAlertasDaLoja(storeId: string) {
  const lotes = await BatchModel.find({ storeId, ativo: true }).select('_id').lean();
  const emitidos = [];
  for (const lote of lotes) {
    const alerta = await emitirAlertaDoLote(storeId, lote._id.toString());
    if (alerta) emitidos.push(alerta);
  }
  return emitidos;
}