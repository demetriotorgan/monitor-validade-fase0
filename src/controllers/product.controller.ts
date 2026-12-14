import type { NextFunction, Request, Response } from 'express';
import { ErroCadastroProduct, traduzirErroProduct } from '../erros/product.erros.js';
import { mapearParaProductListItemDTO, mapearParaProductResponseDTO } from '../mappers/product.mapper.js';
import { validarEntradaAtualizarProduct, validarEntradaCriarProduct, validarEntradaListarProduct } from '../validators/product.validator.js';
import { criarProduct } from '../services/product/criarProduct.js';
import { listarProductPorLoja } from '../services/product/listarProductPorLoja.js';
import { atualizarProduct as atualizarProductService } from '../services/product/atualizarProduct.js';
import { inativarProduct as inativarProductService } from '../services/product/inativarProduct.js';
import { validarEntradaImportarProducts } from '../validators/importacao-product.validator.js';
import { importarProducts as importarProductsService } from '../services/product/importarProducts.js';
import { lerPlanilhaProducts } from '../services/product/lerPlanilhaProducts.js';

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
};

//------Controllers de edição---------
export async function atualizarProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultadoValidacao = validarEntradaAtualizarProduct(
      req.params.id,
      req.body ?? {}
    );

    if (!resultadoValidacao.sucesso) {
      throw resultadoValidacao.erro;
    }

    const produtoAtualizado = await atualizarProductService(
      resultadoValidacao.dados
    );

    res.status(200).json({
      sucesso: true,
      mensagem: 'Produto atualizado com sucesso',
      dados: mapearParaProductResponseDTO(produtoAtualizado),
    });
  } catch (error) {
    next(traduzirErroProduct(error));
  }
};

export async function inativarProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultadoValidacao = validarEntradaAtualizarProduct(req.params.id, {
      storeId: req.body?.storeId,
    });

    if (!resultadoValidacao.sucesso) {
      throw resultadoValidacao.erro;
    }

    const produtoInativado = await inativarProductService(
      resultadoValidacao.dados.id,
      resultadoValidacao.dados.storeId
    );

    res.status(200).json({
      sucesso: true,
      mensagem: 'Produto inativado com sucesso',
      dados: mapearParaProductResponseDTO(produtoInativado),
    });
  } catch (error) {
    next(traduzirErroProduct(error));
  }
};

//----------Import Controller
export async function importarProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultadoValidacao = validarEntradaImportarProducts(req.body ?? {});

    if (!resultadoValidacao.sucesso) {
      throw resultadoValidacao.erro;
    }

    const relatorio = await importarProductsService(resultadoValidacao.dados);

    res.status(200).json({
      sucesso: true,
      mensagem: 'Importação concluída',
      dados: relatorio,
    });
  } catch (error) {
    next(traduzirErroProduct(error));
  }
};

//---------Ler Planilha Excel-
export async function importarProductsExcel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      throw new ErroCadastroProduct(
        'Arquivo Excel é obrigatório',
        400,
        'IMPORTACAO_ARQUIVO_OBRIGATORIO'
      );
    }

    const linhas = lerPlanilhaProducts(req.file.buffer);

    const resultadoValidacao = validarEntradaImportarProducts({
      storeId: req.body?.storeId,
      linhas,
    });

    if (!resultadoValidacao.sucesso) {
      throw resultadoValidacao.erro;
    }

    const relatorio = await importarProductsService(resultadoValidacao.dados);

    res.status(200).json({
      sucesso: true,
      mensagem: 'Importação Excel concluída',
      dados: relatorio,
    });
  } catch (error) {
    next(traduzirErroProduct(error));
  }
};