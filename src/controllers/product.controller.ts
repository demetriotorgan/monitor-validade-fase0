import type { NextFunction, Request, Response } from 'express';
import { traduzirErroProduct } from '../erros/product.erros.js';
import { mapearParaProductListItemDTO, mapearParaProductResponseDTO } from '../mappers/product.mapper.js';
import { validarEntradaCriarProduct, validarEntradaListarProduct } from '../validators/product.validator.js';
import { criarProduct } from '../services/product/criarProduct.js';
import { listarProductPorLoja } from '../services/product/listarProductPorLoja.js';

export async function salvarProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultadoValidacao = validarEntradaCriarProduct(req.body ?? {});

    if (!resultadoValidacao.sucesso) {
      throw resultadoValidacao.erro;
    }

    const dados = resultadoValidacao.dados;

    const novoProduct = await criarProduct(dados);

    res.status(201).json({
      sucesso: true,
      mensagem: 'Produto criado com sucesso',
      dados: mapearParaProductResponseDTO(novoProduct),
    });
  } catch (error) {
    next(traduzirErroProduct(error));
  }
};

export async function listarProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultadoValidacao = validarEntradaListarProduct(req.query);

    if (!resultadoValidacao.sucesso) {
      throw resultadoValidacao.erro;
    }

    const produtos = await listarProductPorLoja(resultadoValidacao.dados);

    res.status(200).json({
      sucesso: true,
      dados: produtos.map(mapearParaProductListItemDTO),
    });
  } catch (error) {
    next(traduzirErroProduct(error));
  }
}
