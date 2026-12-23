import type { AjustarEstoqueInputValidado } from '../../dtos/movimento.dto.js';
import { ErroMovimento } from '../../erros/movimento.erros.js';
import { BatchModel } from '../../models/Batch.js';
import { CategoryModel } from '../../models/Category.js';
import { MovimentoModel } from '../../models/Movimento.js';
import { ProductModel } from '../../models/Product.js';
import { calcularDerivados } from './calcularDerivados.js';

export async function ajustarEstoque(dados: AjustarEstoqueInputValidado, usuarioId: string) {
  const existente = await MovimentoModel.findOne({
    storeId: dados.storeId,
    idempotenciaChave: dados.idempotenciaChave,
  });
  if (existente) return existente;

  const lote = await BatchModel.findOne({
    storeId: dados.storeId,
    codigoUnico: dados.codigoUnico,
    ativo: true,
  });
  if (!lote) {
    throw new ErroMovimento('Lote não encontrado ou excluído para este código único', 404, 'MOVIMENTO_LOTE_NAO_ENCONTRADO');
  }

  if (lote.unidadeControleSnapshot !== 'kg' && !Number.isInteger(dados.quantidade)) {
    throw new ErroMovimento('Quantidade deve ser inteira nesta unidade de controle', 400, 'MOVIMENTO_QUANTIDADE_DECIMAL');
  }

  const derivados = await calcularDerivados(dados.storeId, lote._id.toString(), lote.quantidadeRecebida);
  if (dados.sinal === 'menos' && dados.quantidade > derivados.quantidadeAtual) {
    throw new ErroMovimento('Ajuste não pode deixar a quantidade atual negativa', 409, 'MOVIMENTO_AJUSTE_ABAIXO_DE_ZERO');
  }

  const produto = await ProductModel.findOne({ _id: lote.productId, storeId: dados.storeId });
  const categoria = produto
    ? await CategoryModel.findOne({ _id: produto.categoriaId, storeId: dados.storeId })
    : null;
  if (!produto || !categoria) {
    throw new ErroMovimento('Produto ou categoria do lote não encontrados nesta loja', 409, 'MOVIMENTO_CATEGORIA_NAO_ENCONTRADA');
  }

  try {
    return await MovimentoModel.create({
      storeId: dados.storeId,
      batchId: lote._id,
      codigoUnico: lote.codigoUnico,
      categoriaId: categoria._id,
      categoriaNomeSnapshot: categoria.nome,
      tipo: 'ajuste',
      quantidade: dados.quantidade,
      quantidadeInicialSnapshot: lote.quantidadeRecebida,
      sinal: dados.sinal,
      unidadeSnapshot: lote.unidadeControleSnapshot,
      motivo: dados.motivo,
      idempotenciaChave: dados.idempotenciaChave,
      criadoPor: usuarioId,
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 11000) {
      const original = await MovimentoModel.findOne({
        storeId: dados.storeId,
        idempotenciaChave: dados.idempotenciaChave,
      });
      if (original) return original;
    }
    throw error;
  }
}