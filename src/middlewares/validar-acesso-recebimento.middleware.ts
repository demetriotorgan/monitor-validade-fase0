import type { NextFunction, Request, Response } from 'express';
import { ErroAuth } from '../erros/auth.erros.js';
import { ReceivingImportModel } from '../models/ReceivingImport.js';

export async function validarAcessoRecebimento(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.usuario) {
      next(new ErroAuth('Usuário não autenticado', 401, 'AUTH_TOKEN_AUSENTE'));
      return;
    }

    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const importacao = await ReceivingImportModel.findById(id).select('storeId');

    if (!importacao) {
      next(
        new ErroAuth(
          'Importação não encontrada',
          404,
          'RECEBIMENTO_IMPORTACAO_NAO_ENCONTRADA'
        )
      );
      return;
    }

    if (!req.usuario.storeIds.includes(importacao.storeId.toString())) {
      next(
        new ErroAuth(
          'Usuário sem acesso a esta loja',
          403,
          'AUTH_SEM_ACESSO_LOJA'
        )
      );
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
}