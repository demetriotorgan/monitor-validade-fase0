import type { UsuarioResponseDTO } from '../dtos/auth.dto.js';
import type { IUserDocument } from '../models/User.js';

export function mapearParaUsuarioResponseDTO(
  usuario: IUserDocument
): UsuarioResponseDTO {
  return {
    _id: usuario._id.toString(),
    nome: usuario.nome,
    email: usuario.email,
    cargo: usuario.cargo,
    storeIds: usuario.storeIds.map((storeId) => storeId.toString()),
    ativo: usuario.ativo,
    ultimoLogin: usuario.ultimoLogin
      ? usuario.ultimoLogin.toISOString()
      : null,
    criadoEm: usuario.criadoEm.toISOString(),
    atualizadoEm: usuario.atualizadoEm.toISOString(),
  };
}