import type { NextFunction, Request, Response } from 'express';
import {traduzirErroCategory } from '../erros/category.erros.js'
import { validarEntradaListarCategory, validarEntradaSalvarCategory } from '../validators/category.validator.js';
import { listarCategoryPorLoja } from '../services/category/listarCategoryPorLoja.js';
import { criarCategory } from '../services/category/criarCategory.js';
import { mapearParaCategoryListItemDTO, mapearParaCategoryResponseDTO } from '../mappers/category.mapper.js';

export async function salvarCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultadoValidacao = validarEntradaSalvarCategory(req.body ?? {});

    if (!resultadoValidacao.sucesso) {
      throw resultadoValidacao.erro;
    }

    const novaCategory = await criarCategory(resultadoValidacao.dados, req.usuario!.id);

    res.status(201).json({
      sucesso: true,
      mensagem: 'Categoria criada com sucesso',
      dados: mapearParaCategoryResponseDTO(novaCategory),
    });
  } catch (error) {
    next(traduzirErroCategory(error));
  }
}

export async function listarCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultadoValidacao = validarEntradaListarCategory(req.query);

    if (!resultadoValidacao.sucesso) {
      throw resultadoValidacao.erro;
    }

    const categorias = await listarCategoryPorLoja(resultadoValidacao.dados);

    res.status(200).json({
      sucesso: true,
      dados: categorias.map(mapearParaCategoryListItemDTO),
    });
  } catch (error) {
    next(traduzirErroCategory(error));
  }
}