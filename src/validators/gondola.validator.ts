import mongoose from 'mongoose';
import type {
  ListarGondolaInputValidado, ListarGondolaQueryDTO,
  SalvarGondolaInputValidado, SalvarGondolaRequestDTO,
} from '../dtos/gondola.dto.js';
import { ErroCadastroGondola } from '../erros/gondola.erros.js';

export type ResultadoValidacaoGondola<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroCadastroGondola };

export function validarEntradaSalvarGondola(
  corpo: SalvarGondolaRequestDTO
): ResultadoValidacaoGondola<SalvarGondolaInputValidado> {
  try {
    const { storeId, nome, categoriaId, ativo } = corpo;
    if (typeof storeId !== 'string' || typeof nome !== 'string') {
      throw new ErroCadastroGondola('Loja e nome da gôndola devem ser strings válidas', 400, 'GONDOLA_CAMPOS_OBRIGATORIOS_INVALIDOS');
    }
    const storeIdLimpo = storeId.trim();
    const nomeLimpo = nome.trim();
    if (!storeIdLimpo || !nomeLimpo) {
      throw new ErroCadastroGondola('Loja e nome são obrigatórios', 400, 'GONDOLA_CAMPOS_OBRIGATORIOS');
    }
    if (!mongoose.isValidObjectId(storeIdLimpo)) {
      throw new ErroCadastroGondola('Loja inválida', 400, 'GONDOLA_STORE_INVALIDA');
    }
    if (nomeLimpo.length > 255) {
      throw new ErroCadastroGondola('O nome da gôndola deve ter no máximo 255 caracteres', 400, 'GONDOLA_NOME_MUITO_LONGO');
    }
    const dados: SalvarGondolaInputValidado = { storeId: storeIdLimpo, nome: nomeLimpo };
    if (categoriaId !== undefined && categoriaId !== null && categoriaId !== '') {
      if (typeof categoriaId !== 'string' || !mongoose.isValidObjectId(categoriaId.trim())) {
        throw new ErroCadastroGondola('Categoria inválida', 400, 'GONDOLA_CATEGORIA_INVALIDA');
      }
      dados.categoriaId = categoriaId.trim();
    }
    if (ativo !== undefined && ativo !== null) {
      if (typeof ativo !== 'boolean') {
        throw new ErroCadastroGondola('Ativo deve ser um booleano válido', 400, 'GONDOLA_ATIVO_INVALIDO');
      }
      dados.ativo = ativo;
    }
    return { sucesso: true, dados };
  } catch (error) {
    if (error instanceof ErroCadastroGondola) return { sucesso: false, erro: error };
    throw error;
  }
}

export function validarEntradaListarGondola(
  query: ListarGondolaQueryDTO
): ResultadoValidacaoGondola<ListarGondolaInputValidado> {
  try {
    const { storeId, ativo, busca } = query;
    if (typeof storeId !== 'string' || !storeId.trim()) {
      throw new ErroCadastroGondola('Loja é obrigatória para listar gôndolas', 400, 'GONDOLA_STORE_OBRIGATORIA');
    }
    const storeIdLimpo = storeId.trim();
    if (!mongoose.isValidObjectId(storeIdLimpo)) {
      throw new ErroCadastroGondola('Loja inválida', 400, 'GONDOLA_STORE_INVALIDA');
    }
    const dados: ListarGondolaInputValidado = { storeId: storeIdLimpo };
    if (ativo !== undefined && ativo !== null && ativo !== '') {
      if (ativo === true || ativo === 'true') dados.ativo = true;
      else if (ativo === false || ativo === 'false') dados.ativo = false;
      else throw new ErroCadastroGondola('Ativo deve ser true ou false', 400, 'GONDOLA_ATIVO_INVALIDO');
    }
    if (busca !== undefined && busca !== null && busca !== '') {
      if (typeof busca !== 'string') {
        throw new ErroCadastroGondola('Busca deve ser uma string válida', 400, 'GONDOLA_BUSCA_INVALIDA');
      }
      dados.busca = busca.trim() || undefined;
    }
    return { sucesso: true, dados };
  } catch (error) {
    if (error instanceof ErroCadastroGondola) return { sucesso: false, erro: error };
    throw error;
  }
}