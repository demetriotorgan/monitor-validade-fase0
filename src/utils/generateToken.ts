import jwt from 'jsonwebtoken';
import type { CargoUsuario } from '../types/user.types.js';

export interface TokenPayload {
  id: string;
  cargo: CargoUsuario;
  storeIds: string[];
}

export function generateToken(payload: TokenPayload): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET não configurado');
  }

  return jwt.sign(payload, secret, {
    expiresIn: (process.env.JWT_EXPIRES_IN || '12h') as jwt.SignOptions['expiresIn'],
  });
}