import type { NextFunction, Request, Response } from 'express';
import { ErroAuth } from '../erros/auth.erros.js';
import type { CargoUsuario } from '../types/user.types.js';

export function autorizar(...cargosPermitidos: CargoUsuario[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.usuario) {
      next(new ErroAuth('Usuário não autenticado', 401, 'AUTH_TOKEN_AUSENTE'));
      return;
    }

    if (!cargosPermitidos.includes(req.usuario.cargo)) {
      next(
        new ErroAuth(
          'Acesso negado. Você não tem permissão para isso',
          403,
          'AUTH_SEM_PERMISSAO'
        )
      );
      return;
    }

    next();
  };
}