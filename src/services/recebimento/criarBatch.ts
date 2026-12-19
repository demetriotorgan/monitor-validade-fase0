import mongoose from 'mongoose';
import { BatchModel } from '../../models/Batch.js';
import { CategoryModel } from '../../models/Category.js';
import { ProductModel } from '../../models/Product.js';
import { ErroRecebimento, traduzirErroRecebimento } from '../../erros/recebimento.erros.js';
import type { LinhaRecebimentoDTO } from '../../dtos/recebimento.dto.js';
import type { OrigemCampoLote, OrigemLote } from '../../types/batch.types.js';
import { hojeISO } from '../../validade-lifecycle/tempo/tempo.js';
import { gerarCodigoUnico } from '../../utils/codigo-unico.js';

interface CriarBatchInput {
  storeId: string;
  linha: LinhaRecebimentoDTO;
  usuarioId: string;
  origemLote?: OrigemLote;
  receivingImportId?: string;
  linhaOrigem?: number;
  origemCampo?: OrigemCampoLote;
}

function diasEntre(inicioISO: string, fimISO: string): number {
  const inicio = Date.parse(`${inicioISO}T00:00:00Z`);
  const fim = Date.parse(`${fimISO}T00:00:00Z`);
  return Math.round((fim - inicio) / 86_400_000);
}


export async function criarBatch({
  storeId,
  linha,
  usuarioId,
  origemLote = 'fornecedor',
  receivingImportId,
  linhaOrigem,
  origemCampo = 'planilha',
}: CriarBatchInput) {
  const filtroProduto: Record<string, unknown> = { storeId };
  if (linha.codigoBarras) filtroProduto.codigoBarras = linha.codigoBarras;
  if (linha.codigoBalancaPlu) {
    filtroProduto.codigoBalancaPlu = linha.codigoBalancaPlu;
  }

  const produto = await ProductModel.findOne(filtroProduto);
  if (!produto) {
    throw new ErroRecebimento(
      'Produto não encontrado no cadastro-base desta loja.',
      404,
      'RECEBIMENTO_PRODUTO_NAO_ENCONTRADO',
    );
  }

  if (!produto.ativo) {
    throw new ErroRecebimento(
      'Produto inativo não recebe lote novo.',
      409,
      'RECEBIMENTO_PRODUTO_INATIVO',
    );
  }

  const hoje = hojeISO();
  if (linha.validade < hoje) {
    throw new ErroRecebimento(
      'Lote com validade vencida não pode ser recebido.',
      400,
      'RECEBIMENTO_VALIDADE_VENCIDA',
    );
  }

  if (produto.vidaUtilTipicaDias) {
    const diasAteValidade = diasEntre(hoje, linha.validade);
    if (diasAteValidade > produto.vidaUtilTipicaDias * 2) {
      throw new ErroRecebimento(
        'Validade incoerente com a vida útil típica do produto.',
        400,
        'RECEBIMENTO_VALIDADE_INCOERENTE',
      );
    }
  }

  const categoria = await CategoryModel.findOne({
    _id: produto.categoriaId,
    storeId,
  });

  const antecedenciaDiasSnapshot =
    produto.antecedenciaPadraoDias ?? categoria?.antecedenciaPadraoDias;

  if (antecedenciaDiasSnapshot == null) {
    throw new ErroRecebimento(
      'Produto e categoria sem antecedência padrão configurada.',
      400,
      'RECEBIMENTO_ANTECEDENCIA_AUSENTE',
    );
  }

  for (let tentativa = 0; tentativa < 5; tentativa++) {
    try {
      return await BatchModel.create({
        storeId,
        productId: produto._id,
        lote: linha.lote,
        codigoUnico: gerarCodigoUnico(),
        validade: linha.validade,
        quantidadeRecebida: linha.quantidade,
        unidadeControleSnapshot: produto.unidadeControle,
        origemLote,
        origens: {
          lote: origemCampo,
          validade: origemCampo,
          quantidade: origemCampo,
          custo: origemCampo,
        },
        custo: {
          custoUnitarioSnapshot: linha.custoUnitario,
          valorLote: linha.valorLote,
          origem: origemCampo,
        },
        antecedenciaDiasSnapshot,
        antecedenciaOrigem:
          produto.antecedenciaPadraoDias != null ? 'produto' : 'categoria',
        receivingImportId: receivingImportId
          ? new mongoose.Types.ObjectId(receivingImportId)
          : undefined,
        linhaOrigem,
        ativo: true,
        criadoPor: new mongoose.Types.ObjectId(usuarioId),
        atualizadoPor: new mongoose.Types.ObjectId(usuarioId),
      })
    } catch (erro) {
      const duplicado = erro as { code?: number; keyPattern?: Record<string, unknown> };
      if (duplicado.code === 11000 && duplicado.keyPattern?.codigoUnico) {
        continue;
      }
      throw traduzirErroRecebimento(erro);
    }
  }

  throw new ErroRecebimento(
    'Não foi possível gerar código único para o lote.',
    500,
    'RECEBIMENTO_CODIGO_UNICO_FALHOU',
  );
}