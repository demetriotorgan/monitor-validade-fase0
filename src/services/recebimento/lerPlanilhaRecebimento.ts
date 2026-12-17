import * as XLSX from 'xlsx';
import { ErroRecebimento } from '../../erros/recebimento.erros.js';

const CABECALHOS_ACEITOS: Record<string, string> = {
  codigobarras: 'codigoBarras',
  codigo_barras: 'codigoBarras',
  codigobalancaplu: 'codigoBalancaPlu',
  codigo_balanca_plu: 'codigoBalancaPlu',
  lote: 'lote',
  validade: 'validade',
  quantidade: 'quantidade',
  custounitario: 'custoUnitario',
  custo_unitario: 'custoUnitario',
  valorlote: 'valorLote',
  valor_lote: 'valorLote',
};

function normalizarCabecalho(cabecalho: string): string {
  return cabecalho
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

export function lerPlanilhaRecebimento(
  buffer: Buffer,
): Record<string, unknown>[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const primeiraAba = workbook.SheetNames[0];

  if (!primeiraAba) {
    throw new ErroRecebimento(
      'Planilha sem abas.',
      400,
      'RECEBIMENTO_PLANILHA_SEM_ABAS',
    );
  }

  const sheet = workbook.Sheets[primeiraAba];
  const linhasBrutas = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    sheet,
    { defval: '', raw: false },
  );

  return linhasBrutas.map((linhaBruta) => {
    const linha: Record<string, unknown> = {};

    for (const [cabecalho, valor] of Object.entries(linhaBruta)) {
      const campo = CABECALHOS_ACEITOS[normalizarCabecalho(cabecalho)];
      if (campo) linha[campo] = valor;
    }

    return linha;
  });
}