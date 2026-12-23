import type { RegistrarPerdaInputValidado } from '../../dtos/perda.dto.js';
import { ErroPerda } from '../../erros/perda.erros.js';
import { BatchModel } from '../../models/Batch.js';
import { CategoryModel } from '../../models/Category.js';
import { PerdaModel } from '../../models/Perda.js';
import { ProductModel } from '../../models/Product.js';

function hojeSaoPaulo(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

export async function registrarPerda(dados: RegistrarPerdaInputValidado, usuarioId: string) {
  const existente = await PerdaModel.findOne({
    storeId: dados.storeId,
    idempotenciaChave: dados.idempotenciaChave,
  });
  if (existente) return existente;

  let lote = null;
  if (dados.codigoUnico) {
    lote = await BatchModel.findOne({
      storeId: dados.storeId,
      codigoUnico: dados.codigoUnico,
      ativo: true,
    });    
    if (!lote) {
      throw new ErroPerda('Lote não encontrado ou excluído para este código único', 404, 'PERDA_LOTE_NAO_ENCONTRADO');
    }
  }

  let produto = null;
  if (lote) {
    produto = await ProductModel.findOne({ _id: lote.productId, storeId: dados.storeId });
  } else if (dados.codigoBarras || dados.codigoBalancaPlu) {
    produto = await ProductModel.findOne({
      storeId: dados.storeId,
      ativo: true,
      ...(dados.codigoBarras ? { codigoBarras: dados.codigoBarras } : { codigoBalancaPlu: dados.codigoBalancaPlu }),
    });
    if (!produto) {
      throw new ErroPerda('Produto não encontrado para o código informado', 404, 'PERDA_PRODUTO_NAO_ENCONTRADO');
    }
  }

  if (produto && dados.codigoBarras && produto.codigoBarras && produto.codigoBarras !== dados.codigoBarras) {
    throw new ErroPerda('Código de barras não pertence ao produto do lote', 409, 'PERDA_CODIGO_DE_OUTRO_PRODUTO');
  }

  const categoria = produto
    ? await CategoryModel.findOne({ _id: produto.categoriaId, storeId: dados.storeId })
    : null;
  if (produto && !categoria) {
    throw new ErroPerda('Categoria do produto não encontrada nesta loja', 409, 'PERDA_CATEGORIA_NAO_ENCONTRADA');
  }

  const unidade = lote ? lote.unidadeControleSnapshot : produto?.unidadeControle ?? 'unidade';
  if (unidade !== 'kg' && !Number.isInteger(dados.quantidade)) {
    throw new ErroPerda('Quantidade deve ser inteira nesta unidade de controle', 400, 'PERDA_QUANTIDADE_DECIMAL');
  }

  const valorUnitario = lote ? lote.custo.custoUnitarioSnapshot : dados.valorUnitario;
  if (!valorUnitario) {
    throw new ErroPerda('Perda sem lote exige valor unitário manual', 400, 'PERDA_VALOR_MANUAL_OBRIGATORIO');
  }

  try {
    return await PerdaModel.create({
      storeId: dados.storeId,
      productId: produto?._id,
      codigoBarras: dados.codigoBarras ?? produto?.codigoBarras,
      codigoBalancaPlu: dados.codigoBalancaPlu ?? produto?.codigoBalancaPlu,
      batchId: lote?._id,
      codigoUnico: lote?.codigoUnico,
      loteSnapshot: lote?.lote,
      validadeSnapshot: lote?.validade,
      categoriaId: categoria?._id,
      categoriaNomeSnapshot: categoria?.nome,
      rastreada: Boolean(lote),
      dataPerda: hojeSaoPaulo(),
      quantidade: dados.quantidade,
      unidadeSnapshot: unidade,
      valorUnitarioSnapshot: valorUnitario,
      valorPerda: dados.quantidade * valorUnitario,
      motivo: dados.motivo,
      tipo: 'perda',
      sinal: 'menos',
      idempotenciaChave: dados.idempotenciaChave,
      criadoPor: usuarioId,
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 11000) {
      const original = await PerdaModel.findOne({
        storeId: dados.storeId,
        idempotenciaChave: dados.idempotenciaChave,
      });
      if (original) return original;
    }
    throw error;
  }
}