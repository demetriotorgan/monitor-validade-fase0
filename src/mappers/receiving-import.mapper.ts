import type { IReceivingImportDocument } from '../models/ReceivingImport.js';
import type {
  ReceivingImportCriadaDTO,
  ReceivingImportRelatorioDTO,
  ReceivingImportStatusDTO,
} from '../dtos/recebimento.dto.js';

export function mapearParaReceivingImportCriadaDTO(
  importacao: IReceivingImportDocument,
): ReceivingImportCriadaDTO {
  return {
    importacaoId: importacao._id.toString(),
    status: importacao.status,
    totalLinhas: importacao.totalLinhas,
  };
}

export function mapearParaReceivingImportStatusDTO(
  importacao: IReceivingImportDocument,
): ReceivingImportStatusDTO {
  return {
    importacaoId: importacao._id.toString(),
    storeId: importacao.storeId.toString(),
    status: importacao.status,
    totalLinhas: importacao.totalLinhas,
    linhaAtual: importacao.linhaAtual,
    aceitos: importacao.aceitos,
    rejeitados: importacao.rejeitados,
    percentual: importacao.percentual,
    erro: importacao.erro,
    criadoEm: importacao.criadoEm,
    atualizadoEm: importacao.atualizadoEm,
  };
}

export function mapearParaReceivingImportRelatorioDTO(
  importacao: IReceivingImportDocument,
): ReceivingImportRelatorioDTO {
  return {
    ...mapearParaReceivingImportStatusDTO(importacao),
    linhas: importacao.linhas,
  };
}