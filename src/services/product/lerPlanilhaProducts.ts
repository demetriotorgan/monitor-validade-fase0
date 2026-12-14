import * as XLSX from 'xlsx';
import type { LinhaImportacaoProductRequestDTO } from '../../dtos/importacao-product.dto.js';
import { ErroCadastroProduct } from '../../erros/product.erros.js';

const CABECALHOS_ACEITOS: Record<string, keyof LinhaImportacaoProductRequestDTO> = {
  nome: 'nome',
  categoriaslug: 'categoriaSlug',
  categoria_slug: 'categoriaSlug',
  unidadecontrole: 'unidadeControle',
  unidade_controle: 'unidadeControle',
  codigobarras: 'codigoBarras',
  codigo_barras: 'codigoBarras',
  codigobalancaplu: 'codigoBalancaPlu',
  codigo_balanca_plu: 'codigoBalancaPlu',
  vidatiltipicadias: 'vidaUtilTipicaDias',
  vida_util_tipica_dias: 'vidaUtilTipicaDias',
  antecedenciapadraodias: 'antecedenciaPadraoDias',
  antecedencia_padrao_dias: 'antecedenciaPadraoDias',
  cprodfornecedor: 'cProdFornecedor',
  cprod_fornecedor: 'cProdFornecedor',
  nomefornecedor: 'nomeFornecedor',
  nome_fornecedor: 'nomeFornecedor',
};

function normalizarCabecalho(cabecalho: string): string {
  return cabecalho
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

export function lerPlanilhaProducts(
  buffer: Buffer
): LinhaImportacaoProductRequestDTO[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const primeiraAba = workbook.SheetNames[0];

  if (!primeiraAba) {
    throw new ErroCadastroProduct(
      'Planilha sem abas',
      400,
      'IMPORTACAO_PLANILHA_SEM_ABAS'
    );
  }

  const sheet = workbook.Sheets[primeiraAba];
  const linhasBrutas = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
    raw: false,
  });

  return linhasBrutas.map((linhaBruta) => {
    const linha: LinhaImportacaoProductRequestDTO = {};

    for (const [cabecalho, valor] of Object.entries(linhaBruta)) {
      const campo = CABECALHOS_ACEITOS[normalizarCabecalho(cabecalho)];

      if (campo) {
        linha[campo] = valor;
      }
    }

    return linha;
  });
}