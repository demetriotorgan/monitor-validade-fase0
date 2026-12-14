import type {
  CriarUsuarioInputValidado,
  CriarUsuarioRequestDTO,
  LoginInputValidado,
  LoginRequestDTO,
} from '../dtos/auth.dto.js';
import { ErroAuth } from '../erros/auth.erros.js';
import type { CargoUsuario } from '../types/user.types.js';

const CARGOS: CargoUsuario[] = ['ADMIN', 'SUPERVISOR', 'OPERADOR'];

function textoObrigatorio(valor: unknown, campo: string): string {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new ErroAuth(`${campo} é obrigatório`, 400, 'AUTH_VALIDACAO');
  }

  return valor.trim();
}

export function validarEntradaLogin(
  dados: LoginRequestDTO
): LoginInputValidado {
  return {
    email: textoObrigatorio(dados.email, 'Email').toLowerCase(),
    senha: textoObrigatorio(dados.senha, 'Senha'),
  };
}

export function validarEntradaCriarUsuario(
  dados: CriarUsuarioRequestDTO
): CriarUsuarioInputValidado {
  const nome = textoObrigatorio(dados.nome, 'Nome');
  const email = textoObrigatorio(dados.email, 'Email').toLowerCase();
  const senha = textoObrigatorio(dados.senha, 'Senha');

  if (senha.length < 6) {
    throw new ErroAuth(
      'A senha deve ter pelo menos 6 caracteres',
      400,
      'AUTH_VALIDACAO'
    );
  }

  const cargo = dados.cargo ?? 'OPERADOR';

  if (typeof cargo !== 'string' || !CARGOS.includes(cargo as CargoUsuario)) {
    throw new ErroAuth('Cargo inválido', 400, 'AUTH_VALIDACAO');
  }

  if (!Array.isArray(dados.storeIds) || dados.storeIds.length === 0) {
    throw new ErroAuth(
      'Informe pelo menos uma loja para o usuário',
      400,
      'AUTH_VALIDACAO'
    );
  }

  const storeIds = dados.storeIds.map((storeId) =>
    textoObrigatorio(storeId, 'storeId')
  );

  return {
    nome,
    email,
    senha,
    cargo: cargo as CargoUsuario,
    storeIds: [...new Set(storeIds)],
  };
}