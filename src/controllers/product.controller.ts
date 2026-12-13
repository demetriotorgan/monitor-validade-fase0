import type { NextFunction, Request, Response } from 'express';
import { traduzirErroDuplicidadeProduct } from '../erros/product.erros.js';
import { validarEntradaCriarProduct } from '../validators/product.validator.js'; 
import { criarProduct } from '../validade-lifecycle/orquestrador/camada1-criarProduct.js';

export async function salvarProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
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
      dados: novoProduct,
    });
  } catch (error) {
    next(traduzirErroDuplicidadeProduct(error));
  }
}
