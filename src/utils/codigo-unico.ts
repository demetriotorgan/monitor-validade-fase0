import { randomInt } from 'node:crypto';

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function gerarCodigoUnico(): string {
  let sufixo = '';
  for (let i = 0; i < 8; i++) {
    sufixo += ALFABETO[randomInt(ALFABETO.length)];
  }
  return `MV1-${sufixo}`;
}