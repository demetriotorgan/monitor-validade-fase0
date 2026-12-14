import type {
  CriarUsuarioInputValidado,
  UsuarioResponseDTO,
} from '../../dtos/auth.dto.js';
import { ErroAuth } from '../../erros/auth.erros.js';
import { mapearParaUsuarioResponseDTO } from '../../mappers/user.mapper.js';
import { StoreModel } from '../../models/Store.js';
import { UserModel } from '../../models/User.js';

export async function criarUsuario(
  dados: CriarUsuarioInputValidado
): Promise<UsuarioResponseDTO> {
  const emailExiste = await UserModel.exists({ email: dados.email });

  if (emailExiste) {
    throw new ErroAuth('Email já cadastrado', 409, 'USER_EMAIL_DUPLICADO');
  }

  const lojas = await StoreModel.find({
    _id: { $in: dados.storeIds },
    ativo: true,
  }).select('_id');

  if (lojas.length !== dados.storeIds.length) {
    throw new ErroAuth(
      'Uma ou mais lojas não foram encontradas ou estão inativas',
      404,
      'STORE_NAO_ENCONTRADA'
    );
  }

  const usuario = await UserModel.create({
    nome: dados.nome,
    email: dados.email,
    senha: dados.senha,
    cargo: dados.cargo,
    storeIds: dados.storeIds,
    ativo: true,
  });

  return mapearParaUsuarioResponseDTO(usuario);
}

export async function buscarUsuarioAtual(
  usuarioId: string
): Promise<UsuarioResponseDTO> {
  const usuario = await UserModel.findById(usuarioId);

  if (!usuario) {
    throw new ErroAuth('Usuário não encontrado', 404, 'USER_NAO_ENCONTRADO');
  }

  if (!usuario.ativo) {
    throw new ErroAuth('Usuário desativado', 403, 'AUTH_USUARIO_INATIVO');
  }

  return mapearParaUsuarioResponseDTO(usuario);
}

export async function listarUsuarios(): Promise<UsuarioResponseDTO[]> {
  const usuarios = await UserModel.find().sort({ criadoEm: -1 });
  return usuarios.map(mapearParaUsuarioResponseDTO);
}

export async function inativarUsuario(
  usuarioId: string
): Promise<UsuarioResponseDTO> {
  const usuario = await UserModel.findById(usuarioId);

  if (!usuario) {
    throw new ErroAuth('Usuário não encontrado', 404, 'USER_NAO_ENCONTRADO');
  }

  usuario.ativo = false;
  await usuario.save({ validateBeforeSave: false });

  return mapearParaUsuarioResponseDTO(usuario);
}