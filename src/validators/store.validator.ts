import type {
  CriarStoreInputValidado,
  CriarStoreRequestDTO,
} from '../dtos/store.dto.js';
import { ErroCadastroStore } from '../erros/store.erros.js';

export type ResultadoValidacaoStore<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroCadastroStore };

const TAMANHO_MAX_NOME_STORE = 255;
const TAMANHO_MAX_SLUG_STORE = 120;
const PADRAO_SLUG_STORE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validarEntradaCriarStore(
  corpo: CriarStoreRequestDTO
): ResultadoValidacaoStore<CriarStoreInputValidado> {
  try {
    const { nome, slug, ativo } = corpo;

    if (typeof nome !== 'string' || typeof slug !== 'string') {
      throw new ErroCadastroStore(
        'Nome e slug da loja devem ser strings válidas',
        400,
        'STORE_CAMPOS_OBRIGATORIOS_INVALIDOS'
      );
    }

    if (ativo !== undefined && ativo !== null && typeof ativo !== 'boolean') {
      throw new ErroCadastroStore(
        'Ativo deve ser um booleano válido',
        400,
        'STORE_ATIVO_INVALIDO'
      );
    }

    const nomeLimpo = nome.trim();
    const slugNormalizado = slug.trim().toLowerCase();

    if (!nomeLimpo || !slugNormalizado) {
      throw new ErroCadastroStore(
        'Nome e slug são obrigatórios',
        400,
        'STORE_CAMPOS_OBRIGATORIOS'
      );
    }

    if (nomeLimpo.length > TAMANHO_MAX_NOME_STORE) {
      throw new ErroCadastroStore(
        `O nome da loja deve ter no máximo ${TAMANHO_MAX_NOME_STORE} caracteres`,
        400,
        'STORE_NOME_MUITO_LONGO'
      );
    }

    if (slugNormalizado.length > TAMANHO_MAX_SLUG_STORE) {
      throw new ErroCadastroStore(
        `O slug da loja deve ter no máximo ${TAMANHO_MAX_SLUG_STORE} caracteres`,
        400,
        'STORE_SLUG_MUITO_LONGO'
      );
    }

    if (!PADRAO_SLUG_STORE.test(slugNormalizado)) {
      throw new ErroCadastroStore(
        'O slug da loja deve usar apenas letras minúsculas, números e hífens',
        400,
        'STORE_SLUG_INVALIDO'
      );
    }

    const dados: CriarStoreInputValidado = {
      nome: nomeLimpo,
      slug: slugNormalizado,
    };

    if (ativo !== undefined && ativo !== null) {
      dados.ativo = ativo;
    }

    return { sucesso: true, dados };
  } catch (error) {
    if (error instanceof ErroCadastroStore) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
}