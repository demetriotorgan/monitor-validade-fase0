import type { AlertaResponseDTO } from '../dtos/alerta.dto.js';
import type { RiscoLote } from '../services/alerta/cicloVidaAlerta.js';
import type { IAlerta } from '../types/alerta.types.js';

import type { AcaoAlertaResponseDTO } from '../dtos/alerta.dto.js';
import type { IAcaoAlerta } from '../types/alerta.types.js';

export function alertaParaDTO(alerta: IAlerta, riscoAtual: RiscoLote): AlertaResponseDTO {
  return {
    _id: alerta._id.toString(),
    storeId: alerta.storeId.toString(),
    batchId: alerta.batchId.toString(),
    alertaAnteriorId: alerta.alertaAnteriorId?.toString(),
    fase: alerta.fase,
    periodoNascimento: alerta.periodoNascimento,
    diasRestantesNascimento: alerta.diasRestantesNascimento,
    quantidadeRiscoNascimento: alerta.quantidadeRiscoNascimento,
    valorRiscoNascimento: alerta.valorRiscoNascimento,
    quantidadeRiscoAtual: riscoAtual.quantidadeRisco,
    valorRiscoAtual: riscoAtual.valorRisco,
    periodoAtual: riscoAtual.periodo,
    diasRestantesAtual: riscoAtual.diasRestantes,
    encerramento: alerta.encerramento
      ? {
          desfecho: alerta.encerramento.desfecho,
          observacao: alerta.encerramento.observacao,
          encerradoPor: alerta.encerramento.encerradoPor.toString(),
          encerradoEm: alerta.encerramento.encerradoEm,
          quantidadeRiscoSnapshot: alerta.encerramento.quantidadeRiscoSnapshot,
          valorRiscoSnapshot: alerta.encerramento.valorRiscoSnapshot,
        }
      : undefined,
    criadoEm: alerta.criadoEm,
    atualizadoEm: alerta.atualizadoEm,
  };
}

export function acaoAlertaParaDTO(acao: IAcaoAlerta): AcaoAlertaResponseDTO {
  return {
    _id: acao._id.toString(),
    storeId: acao.storeId.toString(),
    alertaId: acao.alertaId.toString(),
    tipo: acao.tipo,
    quantidadeAfetada: acao.quantidadeAfetada,
    precoAntes: acao.precoAntes,
    precoDepois: acao.precoDepois,
    contagemId: acao.contagemId?.toString(),
    perdaId: acao.perdaId?.toString(),
    observacao: acao.observacao,
    criadoPor: acao.criadoPor.toString(),
    criadoEm: acao.criadoEm,
  };
}