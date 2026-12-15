import mongoose from 'mongoose';
import type { CategoryListItemDTO, CategoryResponseDTO, SalvarCategoryInputValidado } from '../dtos/category.dto.js';
import type { ICategoryDocument } from '../models/Category.js';
import { ICriarCategory } from '../types/category.types.js';

export function mapearParaCriarCategory(
  dados: SalvarCategoryInputValidado
): ICriarCategory {
  const dadosCategory: ICriarCategory = {
    storeId: new mongoose.Types.ObjectId(dados.storeId),
    nome: dados.nome,
    slug: dados.slug,
  };

  if (dados.antecedenciaPadraoDias !== undefined) {
    dadosCategory.antecedenciaPadraoDias = dados.antecedenciaPadraoDias;
  }

  if (dados.ativo !== undefined) {
    dadosCategory.ativo = dados.ativo;
  }

  if (dados.descricao !== undefined) {
    dadosCategory.descricao = dados.descricao;
  }

  return dadosCategory;
}

export function mapearParaCategoryResponseDTO(
  category: ICategoryDocument
): CategoryResponseDTO {
  const resposta: CategoryResponseDTO = {
    _id: category._id.toString(),
    storeId: category.storeId.toString(),
    nome: category.nome,
    slug: category.slug,
    ativo: category.ativo,
    criadoEm: category.criadoEm.toISOString(),
    atualizadoEm: category.atualizadoEm.toISOString(),
    criadoPor: category.criadoPor?.toString(),
    atualizadoPor: category.atualizadoPor?.toString(),
  };

  if (category.antecedenciaPadraoDias !== undefined) {
    resposta.antecedenciaPadraoDias = category.antecedenciaPadraoDias;
  }

  if (category.descricao !== undefined) {
    resposta.descricao = category.descricao;
  }

  return resposta;
}

export function mapearParaCategoryListItemDTO(
  category: ICategoryDocument
): CategoryListItemDTO {
  const item: CategoryListItemDTO = {
    _id: category._id.toString(),
    storeId: category.storeId.toString(),
    nome: category.nome,
    slug: category.slug,
    ativo: category.ativo,
  };

  if (category.antecedenciaPadraoDias !== undefined) {
    item.antecedenciaPadraoDias = category.antecedenciaPadraoDias;
  }

  if (category.descricao !== undefined) {
    item.descricao = category.descricao;
  }

  return item;
}