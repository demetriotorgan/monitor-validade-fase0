import { alertaParaDTO } from '../../mappers/alerta.mapper.js';
import { AlertaModel } from '../../models/Alerta.js';
import { montarContextoAlerta } from './contextoAlerta.js';

export async function listarAlertasEncerrados(storeId: string, limite = 5) {
  const encerrados = await AlertaModel.find({ storeId, fase: 'encerrado' })
    .sort({ 'encerramento.encerradoEm': -1 })
    .limit(limite)
    .lean();

  const lista = [];
  for (const alerta of encerrados) {
    const contexto = await montarContextoAlerta(storeId, alerta);
    lista.push(alertaParaDTO(alerta, contexto));
  }
  return lista;
}