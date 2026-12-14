import type { NextFunction, Request, Response } from 'express';
import { ErroAuth } from '../erros/auth.erros.js';

function extrairStoreId(req: Request): string | undefined {
  const candidatos = [
    req.body?.storeId,
    req.query?.storeId,
    req.params?.storeId,
  ];

  const storeId = candidatos.find(
    (valor) => typeof valor === 'string' && valor.trim()
  );

  return typeof storeId === 'string' ? storeId.trim() : undefined;
}

export function validarAcessoLoja(req: Request, _res: Response,next: NextFunction): void {
  if (!req.usuario) {
    next(new ErroAuth('Usuário não autenticado', 401, 'AUTH_TOKEN_AUSENTE'));
    return;
  }

  const storeId = extrairStoreId(req);

  if (!storeId) {
    next();
    return;
  }

  if (!req.usuario.storeIds.includes(storeId)) {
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
}