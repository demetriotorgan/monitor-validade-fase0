import type { AlertaDetalheResponseDTO } from '../../dtos/alerta.dto.js';
import { ErroAlerta } from '../../erros/alerta.erros.js';
import { acaoAlertaParaDTO, alertaParaDTO } from '../../mappers/alerta.mapper.js';
import { AcaoAlertaModel } from '../../models/AcaoAlerta.js';
import { AlertaModel } from '../../models/Alerta.js';
import { calcularRiscoLote } from './cicloVidaAlerta.js';

export async function consultarAlerta(
  storeId: string,
  alertaId: string,
): Promise<AlertaDetalheResponseDTO> {
  const alerta = await AlertaModel.findOne({ _id: alertaId, storeId }).lean();
  if (!alerta) {
    throw new ErroAlerta('Alerta não encontrado nesta loja', 404, 'ALERTA_NAO_ENCONTRADO');
  }

  const riscoAtual = await calcularRiscoLote(storeId, alerta.batchId.toString());
  const acoes = await AcaoAlertaModel.find({ storeId, alertaId })
    .sort({ criadoEm: 1 })
    .lean();

  const ultimoAssumiu = [...acoes].reverse().find((acao) => acao.tipo === 'assumiu');

  return {
    ...alertaParaDTO(
      alerta,
      riscoAtual ?? {
        quantidadeRisco: 0,
        valorRisco: 0,
        periodo: alerta.periodoNascimento,
        diasRestantes: alerta.diasRestantesNascimento,
      },
    ),
    responsavelId: ultimoAssumiu?.criadoPor.toString(),
    acoes: acoes.map(acaoAlertaParaDTO),
  };
}