import type {
  ImportarProductsInputValidado,
  LinhaImportacaoResultadoDTO,
} from '../../dtos/importacao-product.dto.js';
import { ErroCadastroProduct } from '../../erros/product.erros.js';
import { mapearParaProductResponseDTO } from '../../mappers/product.mapper.js';
import { CategoryModel } from '../../models/Category.js';
import { ImportacaoProductModel } from '../../models/ImportacaoProduct.js';
import { ProductModel } from '../../models/Product.js';
import { StoreModel } from '../../models/Store.js';
import { validarLinhaImportacaoProduct } from '../../validators/importacao-product.validator.js';

function linhaVazia(linha: Record<string, unknown>): boolean {
  return Object.values(linha).every(
    (valor) => valor === undefined || valor === null || valor === ''
  );
}

async function atualizarProgresso(
  importacaoId: string,
  dados: Partial<{
    status: string;
    linhaAtual: number;
    criados: number;
    jaExistentes: number;
    rejeitados: number;
    percentual: number;
    linhas: LinhaImportacaoResultadoDTO[];
    erro: string;
  }>
) {
  await ImportacaoProductModel.findByIdAndUpdate(importacaoId, dados);
}

export async function iniciarImportacaoProducts(dados: ImportarProductsInputValidado, usuarioId: string) {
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

  const totalLinhas = dados.linhas.filter(
    (linha) => linha && !linhaVazia(linha as Record<string, unknown>)
  ).length;

  const importacao = await ImportacaoProductModel.create({
    storeId: dados.storeId,
    status: 'pendente',
    totalLinhas,
    linhaAtual: 0,
    criados: 0,
    jaExistentes: 0,
    rejeitados: 0,
    percentual: 0,
    linhas: [],
    criadoPor: usuarioId,
    atualizadoPor: usuarioId
  });

  void processarImportacaoProducts(importacao._id.toString(), dados, usuarioId);

  return importacao;
}

async function processarImportacaoProducts(
  importacaoId: string,
  dados: ImportarProductsInputValidado,
  usuarioId: string
) {
  const resultados: LinhaImportacaoResultadoDTO[] = [];
  const identidadesAceitasNoLote = new Set<string>();

  let criados = 0;
  let jaExistentes = 0;
  let rejeitados = 0;
  let processadas = 0;

  try {
    await atualizarProgresso(importacaoId, { status: 'processando' });

    const categorias = await CategoryModel.find({ storeId: dados.storeId })
      .select('_id slug ativo')
      .lean();

    const categoriaPorSlug = new Map(
      categorias.map((categoria) => [categoria.slug, categoria])
    );

    const produtosExistentes = await ProductModel.find({
      storeId: dados.storeId,
      ativo: true,
    }).select('_id codigoBarras codigoBalancaPlu');

    const existentePorIdentidade = new Map<string, (typeof produtosExistentes)[number]>();

    for (const produto of produtosExistentes) {
      if (produto.codigoBarras) {
        existentePorIdentidade.set(`codigoBarras:${produto.codigoBarras}`, produto);
      }
      if (produto.codigoBalancaPlu) {
        existentePorIdentidade.set(`codigoBalancaPlu:${produto.codigoBalancaPlu}`, produto);
      }
    }

    const totalLinhas = dados.linhas.filter(
      (linha) => linha && !linhaVazia(linha as Record<string, unknown>)
    ).length;

    for (let indice = 0; indice < dados.linhas.length; indice += 1) {
      const linhaBruta = dados.linhas[indice] as Record<string, unknown>;

      if (!linhaBruta || linhaVazia(linhaBruta)) {
        continue;
      }

      processadas += 1;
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
      } else {
        const linha = validacao.dados;

        const chavesIdentidade = [
          linha.codigoBarras ? `codigoBarras:${linha.codigoBarras}` : undefined,
          linha.codigoBalancaPlu ? `codigoBalancaPlu:${linha.codigoBalancaPlu}` : undefined,
        ].filter((chave): chave is string => Boolean(chave));

        const duplicadaNoLote = chavesIdentidade.some((chave) =>
          identidadesAceitasNoLote.has(chave)
        );

        const categoria = categoriaPorSlug.get(linha.categoriaSlug);

        if (duplicadaNoLote) {
          rejeitados += 1;
          resultados.push({
            linha: numeroLinha,
            nome: linha.nome,
            resultado: 'rejeitado',
            motivo: 'Identidade duplicada na planilha',
          });
        } else if (!categoria) {
          rejeitados += 1;
          resultados.push({
            linha: numeroLinha,
            nome: linha.nome,
            resultado: 'rejeitado',
            motivo: `Categoria não encontrada: ${linha.categoriaSlug}`,
          });
        } else if (!categoria.ativo) {
          rejeitados += 1;
          resultados.push({
            linha: numeroLinha,
            nome: linha.nome,
            resultado: 'rejeitado',
            motivo: `Categoria inativa: ${linha.categoriaSlug}`,
          });
        } else {
          const produtoExistente = chavesIdentidade
            .map((chave) => existentePorIdentidade.get(chave))
            .find(Boolean);

          if (produtoExistente) {
            jaExistentes += 1;
            chavesIdentidade.forEach((chave) => identidadesAceitasNoLote.add(chave));

            const produtoCompleto = await ProductModel.findById(produtoExistente._id);

            resultados.push({
              linha: numeroLinha,
              nome: linha.nome,
              resultado: 'ja_existente',
              produto: produtoCompleto
                ? mapearParaProductResponseDTO(produtoCompleto)
                : undefined,
            });
          } else {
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
        }
      }

      if (processadas % 10 === 0 || processadas === totalLinhas) {
        await atualizarProgresso(importacaoId, {
          linhaAtual: processadas,
          criados,
          jaExistentes,
          rejeitados,
          percentual: totalLinhas ? Math.round((processadas / totalLinhas) * 100) : 100,
          linhas: resultados,
        });
      }
    }

    await atualizarProgresso(importacaoId, {
      status: 'concluida',
      linhaAtual: processadas,
      criados,
      jaExistentes,
      rejeitados,
      percentual: 100,
      linhas: resultados,
    });
  } catch (error) {
    await atualizarProgresso(importacaoId, {
      status: 'erro',
      erro: error instanceof Error ? error.message : 'Erro na importação',
      linhas: resultados,
    });
  }
}