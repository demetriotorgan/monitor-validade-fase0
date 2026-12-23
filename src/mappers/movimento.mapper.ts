import type { MovimentoResponseDTO } from '../dtos/movimento.dto.js';
import type { IMovimentoDocument } from '../models/Movimento.js';

export function mapearParaMovimentoResponseDTO(movimento: IMovimentoDocument): MovimentoResponseDTO {
  const resposta: MovimentoResponseDTO = {
    _id: movimento._id.toString(),
    storeId: movimento.storeId.toString(),
    batchId: movimento.batchId.toString(),
    codigoUnico: movimento.codigoUnico,
    tipo: movimento.tipo,
    quantidade: movimento.quantidade,
    quantidadeInicialSnapshot: movimento.quantidadeInicialSnapshot,
    sinal: movimento.sinal,
    unidadeSnapshot: movimento.unidadeSnapshot,
    idempotenciaChave: movimento.idempotenciaChave,
    criadoPor: movimento.criadoPor?.toString(),
    criadoEm: movimento.criadoEm!.toISOString(),
    atualizadoEm: movimento.atualizadoEm!.toISOString(),
  };
  if (movimento.categoriaId) resposta.categoriaId = movimento.categoriaId.toString();
  if (movimento.categoriaNomeSnapshot) resposta.categoriaNomeSnapshot = movimento.categoriaNomeSnapshot;
  if (movimento.motivo) resposta.motivo = movimento.motivo;
  if (movimento.movimentoOriginalId) resposta.movimentoOriginalId = movimento.movimentoOriginalId.toString();
  return resposta;
}