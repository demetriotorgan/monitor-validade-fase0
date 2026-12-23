import type { PerdaResponseDTO } from '../dtos/perda.dto.js';
import type { IPerdaDocument } from '../models/Perda.js';

export function mapearParaPerdaResponseDTO(perda: IPerdaDocument): PerdaResponseDTO {
    const resposta: PerdaResponseDTO = {
        _id: perda._id.toString(),
        storeId: perda.storeId.toString(),
        rastreada: perda.rastreada,
        dataPerda: perda.dataPerda,
        quantidade: perda.quantidade,
        unidadeSnapshot: perda.unidadeSnapshot,
        valorUnitarioSnapshot: perda.valorUnitarioSnapshot,
        valorPerda: perda.valorPerda,
        motivo: perda.motivo,
        tipo: perda.tipo,
        sinal: perda.sinal,
        idempotenciaChave: perda.idempotenciaChave,
        criadoPor: perda.criadoPor?.toString(),
        criadoEm: perda.criadoEm!.toISOString(),
        atualizadoEm: perda.atualizadoEm!.toISOString(),
    };
    if (perda.productId) resposta.productId = perda.productId.toString();
    if (perda.codigoBarras) resposta.codigoBarras = perda.codigoBarras;
    if (perda.codigoBalancaPlu) resposta.codigoBalancaPlu = perda.codigoBalancaPlu;
    if (perda.batchId) resposta.batchId = perda.batchId.toString();
    if (perda.codigoUnico) resposta.codigoUnico = perda.codigoUnico;
    if (perda.loteSnapshot) resposta.loteSnapshot = perda.loteSnapshot;
    if (perda.validadeSnapshot) resposta.validadeSnapshot = perda.validadeSnapshot;
    if (perda.categoriaId) resposta.categoriaId = perda.categoriaId.toString();
    if (perda.categoriaNomeSnapshot) resposta.categoriaNomeSnapshot = perda.categoriaNomeSnapshot;
    if (perda.perdaOriginalId) resposta.perdaOriginalId = perda.perdaOriginalId.toString();
    return resposta;
}