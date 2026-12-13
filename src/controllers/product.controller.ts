import type { NextFunction, Request, Response } from 'express';
import { traduzirErroProduct } from '../erros/product.erros.js';
import { mapearParaProductResponseDTO } from '../mappers/product.mapper.js';
import { validarEntradaCriarProduct } from '../validators/product.validator.js';
import { criarProduct } from '../services/product/criarProduct.js';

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
}
