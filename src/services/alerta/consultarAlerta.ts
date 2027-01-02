import type { AlertaDetalheResponseDTO } from '../../dtos/alerta.dto.js';
import { ErroAlerta } from '../../erros/alerta.erros.js';
import { acaoAlertaParaDTO, alertaParaDTO } from '../../mappers/alerta.mapper.js';
import { AcaoAlertaModel } from '../../models/AcaoAlerta.js';
import { AlertaModel } from '../../models/Alerta.js';
import { montarContextoAlerta } from './contextoAlerta.js';

export async function consultarAlerta(
  storeId: string,
  alertaId: string,
): Promise<AlertaDetalheResponseDTO> {
  const alerta = await AlertaModel.findOne({ _id: alertaId, storeId }).lean();
  if (!alerta) {
    throw new ErroAlerta('Alerta não encontrado nesta loja', 404, 'ALERTA_NAO_ENCONTRADO');
  }

  const contexto = await montarContextoAlerta(storeId, alerta);
  const acoes = await AcaoAlertaModel.find({ storeId, alertaId })
    .sort({ criadoEm: 1 })
    .lean();

  return {
    ...alertaParaDTO(alerta, contexto),
    acoes: acoes.map(acaoAlertaParaDTO),
  };
}