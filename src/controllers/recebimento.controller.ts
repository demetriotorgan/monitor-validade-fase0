import type { NextFunction, Request, Response } from 'express';
import {
  ErroRecebimento,
  traduzirErroRecebimento,
} from '../erros/recebimento.erros.js';
import { lerPlanilhaRecebimento } from '../services/recebimento/lerPlanilhaRecebimento.js';
import { iniciarImportacaoRecebimento } from '../services/recebimento/importarRecebimentoAssincrono.js';
import { ReceivingImportModel } from '../models/ReceivingImport.js';
import {
  mapearParaReceivingImportCriadaDTO,
  mapearParaReceivingImportRelatorioDTO,
  mapearParaReceivingImportStatusDTO,
} from '../mappers/receiving-import.mapper.js';

export async function importarRecebimentoExcel(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.file) {
      throw new ErroRecebimento(
        'Arquivo Excel é obrigatório.',
        400,
        'RECEBIMENTO_ARQUIVO_OBRIGATORIO',
      );
    }

    const storeId = String(req.body?.storeId ?? '');
    if (!storeId) {
      throw new ErroRecebimento(
        'Loja é obrigatória.',
        400,
        'RECEBIMENTO_LOJA_OBRIGATORIA',
      );
    }

    const linhas = lerPlanilhaRecebimento(req.file.buffer);
    const importacao = await iniciarImportacaoRecebimento({
      storeId,
      linhas,
      usuarioId: req.usuario!.id,
    });

    res.status(202).json({
      sucesso: true,
      mensagem: 'Importação de recebimento iniciada',
      dados: mapearParaReceivingImportCriadaDTO(importacao),
    });
  } catch (error) {
    next(traduzirErroRecebimento(error));
  }
}

export async function consultarStatusRecebimento(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const importacao = await ReceivingImportModel.findById(req.params.id);
    if (!importacao) {
      throw new ErroRecebimento(
        'Importação de recebimento não encontrada.',
        404,
        'RECEBIMENTO_IMPORTACAO_NAO_ENCONTRADA',
      );
    }

    res.status(200).json({
      sucesso: true,
      dados: mapearParaReceivingImportStatusDTO(importacao),
    });
  } catch (error) {
    next(traduzirErroRecebimento(error));
  }
}

export async function consultarRelatorioRecebimento(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const importacao = await ReceivingImportModel.findById(req.params.id);
    if (!importacao) {
      throw new ErroRecebimento(
        'Importação de recebimento não encontrada.',
        404,
        'RECEBIMENTO_IMPORTACAO_NAO_ENCONTRADA',
      );
    }

    res.status(200).json({
      sucesso: true,
      dados: mapearParaReceivingImportRelatorioDTO(importacao),
    });
  } catch (error) {
    next(traduzirErroRecebimento(error));
  }
}