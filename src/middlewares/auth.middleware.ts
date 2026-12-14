import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ErroAuth } from '../erros/auth.erros.js';
import type { TokenPayload } from '../utils/generateToken.js';

export function autenticar(req: Request, _res: Response,next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    next(new ErroAuth('Token não fornecido', 401, 'AUTH_TOKEN_AUSENTE'));
    return;
  }

  const [tipo, token] = authHeader.split(' ');

  if (tipo !== 'Bearer' || !token) {
    next(new ErroAuth('Token mal formatado', 401, 'AUTH_TOKEN_INVALIDO'));
    return;
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    next(new Error('JWT_SECRET não configurado'));
    return;
  }

  try {
    const decoded = jwt.verify(token, secret) as TokenPayload;

    req.usuario = {
      id: decoded.id,
      cargo: decoded.cargo,
      storeIds: decoded.storeIds ?? [],
    };

    next();
  } catch {
    next(new ErroAuth('Token inválido ou expirado', 401, 'AUTH_TOKEN_INVALIDO'));
  }
};