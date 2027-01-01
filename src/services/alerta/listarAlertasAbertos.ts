import { alertaParaDTO } from '../../mappers/alerta.mapper.js';
import { AlertaModel } from '../../models/Alerta.js';
import { calcularRiscoLote, emitirAlertasDaLoja } from './cicloVidaAlerta.js';

export async function listarAlertasAbertos(storeId: string) {
  await emitirAlertasDaLoja(storeId);

  const abertos = await AlertaModel.find({
    storeId,
    fase: { $in: ['emitido', 'em-acao'] },
  }).lean();

  const lista = [];
  for (const alerta of abertos) {
    const riscoAtual = await calcularRiscoLote(storeId, alerta.batchId.toString());
    if (riscoAtual) lista.push(alertaParaDTO(alerta, riscoAtual));
  }

  return lista.sort(
    (a, b) =>
      b.valorRiscoAtual - a.valorRiscoAtual ||
      a.diasRestantesAtual - b.diasRestantesAtual,
  );
}