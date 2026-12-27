import type { RegistrarContagemInputValidado } from '../../dtos/contagem.dto.js';
import { ErroContagem } from '../../erros/contagem.erros.js';
import { BatchModel } from '../../models/Batch.js';
import { CategoryModel } from '../../models/Category.js';
import { ContagemModel } from '../../models/Contagem.js';
import { ProductModel } from '../../models/Product.js';
import { calcularDerivados } from '../movimento/calcularDerivados.js';
import { periodoDoLote } from '../periodo/periodo.js';

export async function registrarContagem(dados: RegistrarContagemInputValidado, usuarioId: string) {
  const existente = await ContagemModel.findOne({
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
    throw new ErroContagem('Lote não encontrado ou excluído para este código único', 404, 'CONTAGEM_LOTE_NAO_ENCONTRADO');
  }
  if (lote.unidadeControleSnapshot !== 'kg' && !Number.isInteger(dados.quantidadeContada)) {
    throw new ErroContagem('Quantidade contada deve ser inteira nesta unidade de controle', 400, 'CONTAGEM_QUANTIDADE_DECIMAL');
  }

  const produto = await ProductModel.findOne({ _id: lote.productId, storeId: dados.storeId });
  if (!produto) {
    throw new ErroContagem('Produto do lote não encontrado nesta loja', 409, 'CONTAGEM_PRODUTO_NAO_ENCONTRADO');
  }
  const categoria = await CategoryModel.findOne({ _id: produto.categoriaId, storeId: dados.storeId });
  if (!categoria) {
    throw new ErroContagem('Categoria do produto não encontrada nesta loja', 409, 'CONTAGEM_CATEGORIA_NAO_ENCONTRADA');
  }

  const derivados = await calcularDerivados(dados.storeId, lote._id.toString(), lote.quantidadeRecebida);
  const possivel = derivados.esperancaAcumulada + derivados.quantidadeAtual;
  if (!dados.confirmarAcimaPossivel && dados.quantidadeContada > possivel) {
    throw new ErroContagem(
      `Quantidade contada maior que o possível (${possivel}). Confirme para registrar.`,
      409,
      'CONTAGEM_ACIMA_POSSIVEL_CONFIRMAR',
    );
  }

  const { periodo } = periodoDoLote(lote.validade, lote.antecedenciaDiasSnapshot);

  try {
    return await ContagemModel.create({
      storeId: dados.storeId,
      batchId: lote._id,
      codigoUnico: lote.codigoUnico,
      productId: produto._id,
      produtoNomeSnapshot: produto.nome,
      categoriaId: categoria._id,
      categoriaNomeSnapshot: categoria.nome,
      loteSnapshot: lote.lote,
      validadeSnapshot: lote.validade,
      tipo: dados.tipo,
      motivo: dados.motivo,
      quantidadeContada: dados.quantidadeContada,
      unidadeSnapshot: lote.unidadeControleSnapshot,
      esperancaAnteriorSnapshot: derivados.esperancaAcumulada,
      incertezaAnteriorSnapshot: derivados.incerteza,
      divergencia: derivados.esperancaAcumulada - dados.quantidadeContada,
      periodoSnapshot: periodo,
      idempotenciaChave: dados.idempotenciaChave,
      criadoPor: usuarioId,
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 11000) {
      const original = await ContagemModel.findOne({
        storeId: dados.storeId,
        idempotenciaChave: dados.idempotenciaChave,
      });
      if (original) return original;
    }
    throw error;
  }
}