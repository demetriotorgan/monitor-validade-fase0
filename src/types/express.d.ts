import type { CargoUsuario } from './user.types.js';

declare global {
  namespace Express {
    interface Request {
      usuario?: {
        id: string;
        cargo: CargoUsuario;
        storeIds: string[];
      };
    }
  }
}

export {};