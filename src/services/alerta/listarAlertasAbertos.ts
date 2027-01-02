import { alertaParaDTO } from '../../mappers/alerta.mapper.js';
import { AlertaModel } from '../../models/Alerta.js';
import { emitirAlertasDaLoja } from './cicloVidaAlerta.js';
import { montarContextoAlerta } from './contextoAlerta.js';

export async function listarAlertasAbertos(storeId: string) {
  await emitirAlertasDaLoja(storeId);

  const abertos = await AlertaModel.find({
    storeId,
    fase: { $in: ['emitido', 'em-acao'] },
  }).lean();

  const lista = [];
  for (const alerta of abertos) {
    const contexto = await montarContextoAlerta(storeId, alerta);
    lista.push(alertaParaDTO(alerta, contexto));
  }

  return lista.sort(
    (a, b) =>
      b.valorRiscoAtual - a.valorRiscoAtual ||
      a.diasRestantesAtual - b.diasRestantesAtual,
  );
}