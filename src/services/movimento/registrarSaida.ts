import type { RegistrarSaidaInputValidado } from '../../dtos/movimento.dto.js';
import { ErroMovimento } from '../../erros/movimento.erros.js';
import { BatchModel } from '../../models/Batch.js';
import { CategoryModel } from '../../models/Category.js';
import { MovimentoModel } from '../../models/Movimento.js';
import { ProductModel } from '../../models/Product.js';
import { calcularDerivados } from './calcularDerivados.js';


function hojeSaoPaulo(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

export async function registrarSaida(dados: RegistrarSaidaInputValidado, usuarioId: string) {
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
  if (lote.validade < hojeSaoPaulo()) {
    throw new ErroMovimento('Lote vencido não pode sair para a área de venda; registre perda', 409, 'MOVIMENTO_LOTE_VENCIDO');
  }
  if (lote.unidadeControleSnapshot !== 'kg' && !Number.isInteger(dados.quantidade)) {
    throw new ErroMovimento('Quantidade deve ser inteira nesta unidade de controle', 400, 'MOVIMENTO_QUANTIDADE_DECIMAL');
  }

  const produto = await ProductModel.findOne({ _id: lote.productId, storeId: dados.storeId });
  if (!produto) {
    throw new ErroMovimento('Produto do lote não encontrado nesta loja', 409, 'MOVIMENTO_PRODUTO_NAO_ENCONTRADO');
  }
  const categoria = await CategoryModel.findOne({ _id: produto.categoriaId, storeId: dados.storeId });
  if (!categoria) {
    throw new ErroMovimento('Categoria do produto não encontrada nesta loja', 409, 'MOVIMENTO_CATEGORIA_NAO_ENCONTRADA');
  }

  const derivados = await calcularDerivados(dados.storeId, lote._id.toString(), lote.quantidadeRecebida);
  if (dados.quantidade > derivados.quantidadeAtual) {
    throw new ErroMovimento(`Quantidade maior que a quantidade atual (${derivados.quantidadeAtual})`, 409, 'MOVIMENTO_ACIMA_ESTOQUE');
  }

  if (!dados.confirmarDuplicidade) {
  const doisMinutosAtras = new Date(Date.now() - 2 * 60 * 1000);
  const saidaRecente = await MovimentoModel.findOne({
    storeId: dados.storeId,
    batchId: lote._id,
    tipo: 'saida',
    criadoEm: { $gte: doisMinutosAtras },
  });
  if (saidaRecente) {
    throw new ErroMovimento(
      'Já houve saída deste lote nos últimos 2 minutos. Confirme para registrar outra.',
      409,
      'MOVIMENTO_DUPLICIDADE_CONFIRMAR',
    );
  }
}

  try {
    return await MovimentoModel.create({
      storeId: dados.storeId,
      batchId: lote._id,
      codigoUnico: lote.codigoUnico,
      categoriaId: categoria._id,
      categoriaNomeSnapshot: categoria.nome,
      tipo: 'saida',
      quantidade: dados.quantidade,
      quantidadeInicialSnapshot: lote.quantidadeRecebida,
      sinal: 'menos',
      unidadeSnapshot: lote.unidadeControleSnapshot,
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