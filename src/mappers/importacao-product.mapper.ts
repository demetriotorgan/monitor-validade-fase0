import type {
  ImportacaoProductRelatorioDTO,
  ImportacaoProductStatusDTO,
} from '../dtos/importacao-product.dto.js';
import type { IImportacaoProductDocument } from '../models/ImportacaoProduct.js';

export function mapearParaImportacaoProductStatusDTO(
  importacao: IImportacaoProductDocument
): ImportacaoProductStatusDTO {
  const dto: ImportacaoProductStatusDTO = {
    importacaoId: importacao._id.toString(),
    storeId: importacao.storeId.toString(),
    status: importacao.status,
    totalLinhas: importacao.totalLinhas,
    linhaAtual: importacao.linhaAtual,
    criados: importacao.criados,
    jaExistentes: importacao.jaExistentes,
    rejeitados: importacao.rejeitados,
    percentual: importacao.percentual,
    criadoEm: importacao.criadoEm.toISOString(),
    criadoPor: importacao.criadoPor?.toString(),
    atualizadoPor: importacao.atualizadoPor?.toString(),
    atualizadoEm: importacao.atualizadoEm.toISOString(),
  };

  if (importacao.erro) {
    dto.erro = importacao.erro;
  }

  return dto;
}

export function mapearParaImportacaoProductRelatorioDTO(
  importacao: IImportacaoProductDocument
): ImportacaoProductRelatorioDTO {
  return {
    ...mapearParaImportacaoProductStatusDTO(importacao),
    linhas: importacao.linhas,
  };
}