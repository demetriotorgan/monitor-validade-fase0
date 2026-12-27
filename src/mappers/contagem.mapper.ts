import type { ContagemResponseDTO } from '../dtos/contagem.dto.js';
import type { IContagem } from '../types/contagem.types.js';

export function contagemParaDTO(contagem: IContagem): ContagemResponseDTO {
  return {
    _id: contagem._id.toString(),
    storeId: contagem.storeId.toString(),
    batchId: contagem.batchId.toString(),
    codigoUnico: contagem.codigoUnico,
    produtoNomeSnapshot: contagem.produtoNomeSnapshot,
    categoriaNomeSnapshot: contagem.categoriaNomeSnapshot,
    loteSnapshot: contagem.loteSnapshot,
    validadeSnapshot: contagem.validadeSnapshot,
    tipo: contagem.tipo,
    motivo: contagem.motivo,
    quantidadeContada: contagem.quantidadeContada,
    unidadeSnapshot: contagem.unidadeSnapshot,
    esperancaAnteriorSnapshot: contagem.esperancaAnteriorSnapshot,
    incertezaAnteriorSnapshot: contagem.incertezaAnteriorSnapshot,
    divergencia: contagem.divergencia,
    periodoSnapshot: contagem.periodoSnapshot,
    criadoPor: contagem.criadoPor.toString(),
    criadoEm: contagem.criadoEm,
  };
}