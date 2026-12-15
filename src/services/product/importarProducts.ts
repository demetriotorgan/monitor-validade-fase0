import type {
  ImportarProductsInputValidado,
  ImportarProductsResponseDTO,
  LinhaImportacaoResultadoDTO,
} from '../../dtos/importacao-product.dto.js';
import { ErroCadastroProduct } from '../../erros/product.erros.js';
import { mapearParaProductResponseDTO } from '../../mappers/product.mapper.js';
import { CategoryModel } from '../../models/Category.js';
import { ProductModel } from '../../models/Product.js';
import { StoreModel } from '../../models/Store.js';
import { validarLinhaImportacaoProduct } from '../../validators/importacao-product.validator.js';

function linhaVazia(linha: Record<string, unknown>): boolean {
  return Object.values(linha).every(
    (valor) => valor === undefined || valor === null || valor === ''
  );
}

export async function importarProducts(dados: ImportarProductsInputValidado, usuarioId: string): Promise<ImportarProductsResponseDTO> {
  const loja = await StoreModel.findById(dados.storeId)
    .select('_id ativo')
    .lean();

  if (!loja) {
    throw new ErroCadastroProduct(
      'Loja não encontrada',
      404,
      'STORE_NAO_ENCONTRADA'
    );
  }

  const resultados: LinhaImportacaoResultadoDTO[] = [];
  const identidadesAceitasNoLote = new Set<string>();

  let criados = 0;
  let jaExistentes = 0;
  let rejeitados = 0;
  let totalLinhas = 0;

  for (let indice = 0; indice < dados.linhas.length; indice += 1) {
    const linhaBruta = dados.linhas[indice] as Record<string, unknown>;

    if (!linhaBruta || linhaVazia(linhaBruta)) {
      continue;
    }

    totalLinhas += 1;
    const numeroLinha = indice + 2;

    const validacao = validarLinhaImportacaoProduct(
      numeroLinha,
      dados.linhas[indice]
    );

    if (!validacao.sucesso) {
      rejeitados += 1;
      resultados.push({
        linha: numeroLinha,
        nome: typeof linhaBruta.nome === 'string' ? linhaBruta.nome : undefined,
        resultado: 'rejeitado',
        motivo: validacao.erro.message,
      });
      continue;
    }

    const linha = validacao.dados;

    const chavesIdentidade = [
      linha.codigoBarras ? `codigoBarras:${linha.codigoBarras}` : undefined,
      linha.codigoBalancaPlu ? `codigoBalancaPlu:${linha.codigoBalancaPlu}` : undefined,
    ].filter((chave): chave is string => Boolean(chave));

    const duplicadaNoLote = chavesIdentidade.some((chave) =>
      identidadesAceitasNoLote.has(chave)
    );

    if (duplicadaNoLote) {
      rejeitados += 1;
      resultados.push({
        linha: numeroLinha,
        nome: linha.nome,
        resultado: 'rejeitado',
        motivo: 'Identidade duplicada na planilha',
      });
      continue;
    }

    const categoria = await CategoryModel.findOne({
      storeId: dados.storeId,
      slug: linha.categoriaSlug,
    })
      .select('_id ativo')
      .lean();

    if (!categoria) {
      rejeitados += 1;
      resultados.push({
        linha: numeroLinha,
        nome: linha.nome,
        resultado: 'rejeitado',
        motivo: `Categoria não encontrada: ${linha.categoriaSlug}`,
      });
      continue;
    }

    if (!categoria.ativo) {
      rejeitados += 1;
      resultados.push({
        linha: numeroLinha,
        nome: linha.nome,
        resultado: 'rejeitado',
        motivo: `Categoria inativa: ${linha.categoriaSlug}`,
      });
      continue;
    }

    const filtroExistente: Record<string, unknown>[] = [];

    if (linha.codigoBarras) {
      filtroExistente.push({ codigoBarras: linha.codigoBarras });
    }

    if (linha.codigoBalancaPlu) {
      filtroExistente.push({ codigoBalancaPlu: linha.codigoBalancaPlu });
    }

    const produtoExistente = await ProductModel.findOne({
      storeId: dados.storeId,
      ativo: true,
      $or: filtroExistente,
    });

    if (produtoExistente) {
      jaExistentes += 1;
      chavesIdentidade.forEach((chave) => identidadesAceitasNoLote.add(chave));
      resultados.push({
        linha: numeroLinha,
        nome: linha.nome,
        resultado: 'ja_existente',
        produto: mapearParaProductResponseDTO(produtoExistente),
      });
      continue;
    }

    try {
      const novoProduto = await ProductModel.create({
        storeId: dados.storeId,
        categoriaId: categoria._id,
        codigoBarras: linha.codigoBarras,
        codigoBalancaPlu: linha.codigoBalancaPlu,
        nome: linha.nome,
        unidadeControle: linha.unidadeControle,
        codigosFornecedor: linha.cProdFornecedor
          ? [
            {
              cProd: linha.cProdFornecedor,
              fornecedor: linha.nomeFornecedor,
            },
          ]
          : [],
        vidaUtilTipicaDias: linha.vidaUtilTipicaDias,
        antecedenciaPadraoDias: linha.antecedenciaPadraoDias,
        ativo: true,
        origemCadastro: 'importacao_excel',
        criadoPor: usuarioId,
        atualizadoPor: usuarioId,
      });

      criados += 1;
      chavesIdentidade.forEach((chave) => identidadesAceitasNoLote.add(chave));
      resultados.push({
        linha: numeroLinha,
        nome: linha.nome,
        resultado: 'criado',
        produto: mapearParaProductResponseDTO(novoProduto),
      });
    } catch (error) {
      rejeitados += 1;
      resultados.push({
        linha: numeroLinha,
        nome: linha.nome,
        resultado: 'rejeitado',
        motivo: error instanceof Error ? error.message : 'Erro ao criar produto',
      });
    }
  }

  return {
    totalLinhas,
    criados,
    jaExistentes,
    rejeitados,
    linhas: resultados,
  };
}