import { ErroRecebimento } from '../erros/recebimento.erros.js';
import type { LinhaRecebimentoDTO } from '../dtos/recebimento.dto.js';

function texto(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

function numero(valor: unknown): number {
  if (typeof valor === 'number') return valor;
  if (typeof valor !== 'string') return NaN;
  const limpo = valor.trim().replace(/\s/g, '');
  return limpo.includes(',')
    ? Number(limpo.replace(/\./g, '').replace(',', '.'))
    : Number(limpo);
}

function normalizarValidade(valor: unknown): string {
  const bruto = texto(valor);
  const partes = bruto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!partes) {
    throw new ErroRecebimento(
      'Validade deve estar no formato DD/MM/AAAA.',
      400,
      'RECEBIMENTO_VALIDADE_INVALIDA',
    );
  }

  const [, dia, mes, ano] = partes;
  const data = new Date(Date.UTC(Number(ano), Number(mes) - 1, Number(dia)));
  const valida =
    data.getUTCFullYear() === Number(ano) &&
    data.getUTCMonth() === Number(mes) - 1 &&
    data.getUTCDate() === Number(dia);

  if (!valida) {
    throw new ErroRecebimento(
      'Validade não é uma data civil válida.',
      400,
      'RECEBIMENTO_VALIDADE_INVALIDA',
    );
  }

  return `${ano}-${mes}-${dia}`;
}

export function validarLinhaRecebimento(
  linhaBruta: Record<string, unknown>,
): LinhaRecebimentoDTO {
  const codigoBarras = texto(linhaBruta.codigoBarras) || undefined;
  const codigoBalancaPlu = texto(linhaBruta.codigoBalancaPlu) || undefined;

  if (!codigoBarras && !codigoBalancaPlu) {
    throw new ErroRecebimento(
      'Produto sem identidade operacional.',
      400,
      'RECEBIMENTO_PRODUTO_SEM_IDENTIDADE',
    );
  }

  const lote = texto(linhaBruta.lote);
  if (!lote) {
    throw new ErroRecebimento(
      'Lote é obrigatório.',
      400,
      'RECEBIMENTO_LOTE_OBRIGATORIO',
    );
  }

  const validade = normalizarValidade(linhaBruta.validade);
  const quantidade = numero(linhaBruta.quantidade);
  const custoUnitario = numero(linhaBruta.custoUnitario);
  const valorLote = numero(linhaBruta.valorLote);

  if (!Number.isFinite(quantidade) || quantidade <= 0) {
    throw new ErroRecebimento(
      'Quantidade deve ser obrigatória e positiva.',
      400,
      'RECEBIMENTO_QUANTIDADE_INVALIDA',
    );
  }

  if (
    !Number.isFinite(custoUnitario) ||
    custoUnitario <= 0 ||
    !Number.isFinite(valorLote) ||
    valorLote <= 0
  ) {
    throw new ErroRecebimento(
      'Custo unitário e valor do lote são obrigatórios e positivos.',
      400,
      'RECEBIMENTO_CUSTO_OBRIGATORIO',
    );
  }

  const esperado = quantidade * custoUnitario;
  if (Math.abs(esperado - valorLote) > 0.02) {
    throw new ErroRecebimento(
      'Valor do lote não confere com quantidade × custo unitário.',
      400,
      'RECEBIMENTO_CUSTO_INCOERENTE',
    );
  }

  return {
    codigoBarras,
    codigoBalancaPlu,
    lote,
    validade,
    quantidade,
    custoUnitario,
    valorLote,
  };
};

export function validarRecebimentoManual(
  entrada: Record<string, unknown>,
): {
  storeId: string;
  origemLote: 'fornecedor' | 'producao_loja';
  linha: LinhaRecebimentoDTO;
} {
  const storeId = texto(entrada.storeId);
  const codigoBarras = texto(entrada.codigoBarras) || undefined;
  const codigoBalancaPlu = texto(entrada.codigoBalancaPlu) || undefined;
  const origemLote = texto(entrada.origemLote);
  const lote = texto(entrada.lote);
  const quantidade = numero(entrada.quantidade);
  const valorUnitario = numero(entrada.valorUnitario);

  if (!storeId || !lote) {
    throw new ErroRecebimento(
      'Loja e lote são obrigatórios.',
      400,
      'RECEBIMENTO_MANUAL_CAMPOS_OBRIGATORIOS',
    );
  }

  if (!codigoBarras && !codigoBalancaPlu) {
    throw new ErroRecebimento(
      'Informe código de barras ou PLU do produto.',
      400,
      'RECEBIMENTO_PRODUTO_SEM_IDENTIDADE',
    );
  }

  if (origemLote !== 'fornecedor' && origemLote !== 'producao_loja') {
    throw new ErroRecebimento(
      'Origem do lote deve ser fornecedor ou producao_loja.',
      400,
      'RECEBIMENTO_ORIGEM_LOTE_INVALIDA',
    );
  }

  if (!Number.isFinite(quantidade) || quantidade <= 0) {
    throw new ErroRecebimento(
      'Quantidade deve ser obrigatória e positiva.',
      400,
      'RECEBIMENTO_QUANTIDADE_INVALIDA',
    );
  }

  if (!Number.isFinite(valorUnitario) || valorUnitario <= 0) {
    throw new ErroRecebimento(
      'Valor unitário é obrigatório e positivo.',
      400,
      'RECEBIMENTO_VALOR_UNITARIO_OBRIGATORIO',
    );
  }

  return {
    storeId,
    origemLote,
    linha: {
      codigoBarras,
      codigoBalancaPlu,
      lote,
      validade: normalizarValidade(entrada.validade),
      quantidade,
      custoUnitario: valorUnitario,
      valorLote: Number((quantidade * valorUnitario).toFixed(2)),
    },
  };
};
