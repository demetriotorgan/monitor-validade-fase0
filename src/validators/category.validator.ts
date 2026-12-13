import mongoose from 'mongoose';
import type {
  ListarCategoryInputValidado,
  ListarCategoryQueryDTO,
  SalvarCategoryInputValidado,
  SalvarCategoryRequestDTO,
} from '../dtos/category.dto.js';
import { ErroCadastroCategory } from '../erros/category.erros.js';

const TAMANHO_MAX_NOME_CATEGORY = 255;
const TAMANHO_MAX_SLUG_CATEGORY = 120;
const TAMANHO_MAX_DESCRICAO_CATEGORY = 500;
const PADRAO_SLUG_CATEGORY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

//--------Salvar Category
export function validarEntradaSalvarCategory(
  corpo: SalvarCategoryRequestDTO
): ResultadoValidacaoCategory<SalvarCategoryInputValidado> {
  try {
    const {
      storeId,
      nome,
      slug,
      antecedenciaPadraoDias,
      ativo,
      descricao,
    } = corpo;

    if (
      typeof storeId !== 'string' ||
      typeof nome !== 'string' ||
      typeof slug !== 'string'
    ) {
      throw new ErroCadastroCategory(
        'Loja, nome e slug da categoria devem ser strings válidas',
        400,
        'CATEGORY_CAMPOS_OBRIGATORIOS_INVALIDOS'
      );
    }

    const storeIdLimpo = storeId.trim();
    const nomeLimpo = nome.trim();
    const slugNormalizado = slug.trim().toLowerCase();

    if (!storeIdLimpo || !nomeLimpo || !slugNormalizado) {
      throw new ErroCadastroCategory(
        'Loja, nome e slug são obrigatórios',
        400,
        'CATEGORY_CAMPOS_OBRIGATORIOS'
      );
    }

    if (!mongoose.isValidObjectId(storeIdLimpo)) {
      throw new ErroCadastroCategory(
        'Loja inválida',
        400,
        'CATEGORY_STORE_INVALIDA'
      );
    }

    if (
      antecedenciaPadraoDias !== undefined &&
      antecedenciaPadraoDias !== null &&
      (typeof antecedenciaPadraoDias !== 'number' ||
        !Number.isInteger(antecedenciaPadraoDias) ||
        antecedenciaPadraoDias < 1)
    ) {
      throw new ErroCadastroCategory(
        'Antecedência padrão deve ser um número inteiro maior que zero',
        400,
        'CATEGORY_ANTECEDENCIA_INVALIDA'
      );
    }

    if (ativo !== undefined && ativo !== null && typeof ativo !== 'boolean') {
      throw new ErroCadastroCategory(
        'Ativo deve ser um booleano válido',
        400,
        'CATEGORY_ATIVO_INVALIDO'
      );
    }

    if (
      descricao !== undefined &&
      descricao !== null &&
      typeof descricao !== 'string'
    ) {
      throw new ErroCadastroCategory(
        'Descrição deve ser uma string válida',
        400,
        'CATEGORY_DESCRICAO_INVALIDA'
      );
    }

    const descricaoLimpa =
      typeof descricao === 'string' ? descricao.trim() : undefined;

    if (nomeLimpo.length > TAMANHO_MAX_NOME_CATEGORY) {
      throw new ErroCadastroCategory(
        `O nome da categoria deve ter no máximo ${TAMANHO_MAX_NOME_CATEGORY} caracteres`,
        400,
        'CATEGORY_NOME_MUITO_LONGO'
      );
    }

    if (slugNormalizado.length > TAMANHO_MAX_SLUG_CATEGORY) {
      throw new ErroCadastroCategory(
        `O slug da categoria deve ter no máximo ${TAMANHO_MAX_SLUG_CATEGORY} caracteres`,
        400,
        'CATEGORY_SLUG_MUITO_LONGO'
      );
    }

    if (!PADRAO_SLUG_CATEGORY.test(slugNormalizado)) {
      throw new ErroCadastroCategory(
        'O slug da categoria deve usar apenas letras minúsculas, números e hífens',
        400,
        'CATEGORY_SLUG_INVALIDO'
      );
    }

    if (
      descricaoLimpa !== undefined &&
      descricaoLimpa.length > TAMANHO_MAX_DESCRICAO_CATEGORY
    ) {
      throw new ErroCadastroCategory(
        `A descrição da categoria deve ter no máximo ${TAMANHO_MAX_DESCRICAO_CATEGORY} caracteres`,
        400,
        'CATEGORY_DESCRICAO_MUITO_LONGA'
      );
    }

    const dados: SalvarCategoryInputValidado = {
      storeId: storeIdLimpo,
      nome: nomeLimpo,
      slug: slugNormalizado,
    };

    if (
      antecedenciaPadraoDias !== undefined &&
      antecedenciaPadraoDias !== null
    ) {
      dados.antecedenciaPadraoDias = antecedenciaPadraoDias;
    }

    if (ativo !== undefined && ativo !== null) {
      dados.ativo = ativo;
    }

    if (descricaoLimpa) {
      dados.descricao = descricaoLimpa;
    }

    return { sucesso: true, dados };
  } catch (error) {
    if (error instanceof ErroCadastroCategory) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
}


//--------Listar Category
export type ResultadoValidacaoCategory<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroCadastroCategory };

export function validarEntradaListarCategory(
  query: ListarCategoryQueryDTO
): ResultadoValidacaoCategory<ListarCategoryInputValidado> {
  try {
    const { storeId, ativo, busca } = query;

    if (typeof storeId !== 'string' || !storeId.trim()) {
      throw new ErroCadastroCategory(
        'Loja é obrigatória para listar categorias',
        400,
        'CATEGORY_STORE_OBRIGATORIA'
      );
    }

    const storeIdLimpo = storeId.trim();

    if (!mongoose.isValidObjectId(storeIdLimpo)) {
      throw new ErroCadastroCategory(
        'Loja inválida',
        400,
        'CATEGORY_STORE_INVALIDA'
      );
    }

    let ativoValidado: boolean | undefined;

    if (ativo !== undefined && ativo !== null && ativo !== '') {
      if (ativo === true || ativo === 'true') {
        ativoValidado = true;
      } else if (ativo === false || ativo === 'false') {
        ativoValidado = false;
      } else {
        throw new ErroCadastroCategory(
          'Ativo deve ser true ou false',
          400,
          'CATEGORY_ATIVO_INVALIDO'
        );
      }
    }

    let buscaLimpa: string | undefined;

    if (busca !== undefined && busca !== null && busca !== '') {
      if (typeof busca !== 'string') {
        throw new ErroCadastroCategory(
          'Busca deve ser uma string válida',
          400,
          'CATEGORY_BUSCA_INVALIDA'
        );
      }

      buscaLimpa = busca.trim() || undefined;
    }

    const dados: ListarCategoryInputValidado = {
      storeId: storeIdLimpo,
    };

    if (ativoValidado !== undefined) {
      dados.ativo = ativoValidado;
    }

    if (buscaLimpa !== undefined) {
      dados.busca = buscaLimpa;
    }

    return { sucesso: true, dados };
  } catch (error) {
    if (error instanceof ErroCadastroCategory) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
}