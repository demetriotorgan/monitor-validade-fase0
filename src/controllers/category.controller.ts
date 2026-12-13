import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import {ErroCadastroCategory, traduzirErroDuplicidadeCategory} from '../erros/category.erros.js'
import { CategoryModel } from '../models/Category.js';
import { StoreModel } from '../models/Store.js';
import type { ICriarCategory } from '../types/category.types.js';

const TAMANHO_MAX_NOME_CATEGORY = 255;
const TAMANHO_MAX_SLUG_CATEGORY = 120;
const TAMANHO_MAX_DESCRICAO_CATEGORY = 500;
const PADRAO_SLUG_CATEGORY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function salvarCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const corpo = (req.body ?? {}) as Record<string, unknown>;
    const {
      storeId,
      nome,
      slug,
      antecedenciaPadraoDias,
      ativo,
      descricao,
    } = corpo;

    // 1. Validação de tipos obrigatórios
    if (
      typeof storeId !== 'string' ||
      typeof nome !== 'string' ||
      typeof slug !== 'string'
    ) {
      throw new ErroCadastroCategory(
        'Loja, nome e slug da categoria devem ser strings válidas',
        400
      );
    }

    if (!mongoose.isValidObjectId(storeId)) {
      throw new ErroCadastroCategory('Loja inválida', 400);
    }

    if (
      antecedenciaPadraoDias !== undefined &&
      (typeof antecedenciaPadraoDias !== 'number' ||
        !Number.isInteger(antecedenciaPadraoDias) ||
        antecedenciaPadraoDias < 1)
    ) {
      throw new ErroCadastroCategory(
        'Antecedência padrão deve ser um número inteiro maior que zero',
        400
      );
    }

    if (ativo !== undefined && typeof ativo !== 'boolean') {
      throw new ErroCadastroCategory('Ativo deve ser um booleano válido', 400);
    }

    if (descricao !== undefined && typeof descricao !== 'string') {
      throw new ErroCadastroCategory('Descrição deve ser uma string válida', 400);
    }

    // 2. Normalização
    const nomeLimpo = nome.trim();
    const slugNormalizado = slug.trim().toLowerCase();
    const descricaoLimpa =
      typeof descricao === 'string' ? descricao.trim() : undefined;

    // 3. Validação de vazio, tamanho e formato
    if (!nomeLimpo || !slugNormalizado) {
      throw new ErroCadastroCategory('Nome e slug são obrigatórios', 400);
    }

    if (nomeLimpo.length > TAMANHO_MAX_NOME_CATEGORY) {
      throw new ErroCadastroCategory(
        `O nome da categoria deve ter no máximo ${TAMANHO_MAX_NOME_CATEGORY} caracteres`,
        400
      );
    }

    if (slugNormalizado.length > TAMANHO_MAX_SLUG_CATEGORY) {
      throw new ErroCadastroCategory(
        `O slug da categoria deve ter no máximo ${TAMANHO_MAX_SLUG_CATEGORY} caracteres`,
        400
      );
    }

    if (!PADRAO_SLUG_CATEGORY.test(slugNormalizado)) {
      throw new ErroCadastroCategory(
        'O slug da categoria deve usar apenas letras minúsculas, números e hífens',
        400
      );
    }

    if (
      descricaoLimpa !== undefined &&
      descricaoLimpa.length > TAMANHO_MAX_DESCRICAO_CATEGORY
    ) {
      throw new ErroCadastroCategory(
        `A descrição da categoria deve ter no máximo ${TAMANHO_MAX_DESCRICAO_CATEGORY} caracteres`,
        400
      );
    }

    // 4. Loja precisa existir e estar ativa
    const loja = await StoreModel.findById(storeId).select('_id ativo').lean();

    if (!loja) {
      throw new ErroCadastroCategory('Loja não encontrada', 404);
    }

    if (!loja.ativo) {
      throw new ErroCadastroCategory('Loja inativa não pode receber categorias', 409);
    }

    // 5. Criação
    const dadosCategory: ICriarCategory = {
      storeId,
      nome: nomeLimpo,
      slug: slugNormalizado,
    };

    if (antecedenciaPadraoDias !== undefined) {
      dadosCategory.antecedenciaPadraoDias = antecedenciaPadraoDias;
    }

    if (ativo !== undefined) {
      dadosCategory.ativo = ativo;
    }

    if (descricaoLimpa) {
      dadosCategory.descricao = descricaoLimpa;
    }

    const novaCategory = await CategoryModel.create(dadosCategory);

    res.status(201).json({
      sucesso: true,
      mensagem: 'Categoria criada com sucesso',
      dados: novaCategory,
    });
  } catch (error) {
    next(traduzirErroDuplicidadeCategory(error));
  }
}