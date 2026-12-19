import mongoose from 'mongoose';
import { ErroCadastroProduct } from '../erros/product.erros.js';
import {
  inteiroPositivoOpcional,
  TAMANHO_MAX_CODIGO_PRODUCT,
  TAMANHO_MAX_NOME_PRODUCT,
  TAMANHO_MAX_ORIGEM_CADASTRO,
  TAMANHO_MAX_UNIDADE_CONTROLE,
  textoOpcional,
  validarCodigosFornecedor,
} from '../utils/product.utils.js';
import type {
  CriarProductInputValidado,
  ResultadoValidacao,
} from '../types/product.validator.type.js';
import { AtualizarProductInputValidado, AtualizarProductRequestDTO, ListarProductInputValidado, ListarProductQueryDTO, ResultadoValidacaoProduct } from '../dtos/product.dto.js';

export function validarEntradaCriarProduct(
  corpo: unknown
): ResultadoValidacao<CriarProductInputValidado> {
  try {
    const dados = (corpo ?? {}) as Record<string, unknown>;
    const {
      storeId,
      codigoBarras,
      codigoBalancaPlu,
      nome,
      categoriaId,
      unidadeControle,
      codigosFornecedor,
      vidaUtilTipicaDias,
      antecedenciaPadraoDias,
      ativo,
      origemCadastro,
    } = dados;

    if (
      typeof storeId !== 'string' ||
      typeof categoriaId !== 'string' ||
      typeof nome !== 'string' ||
      typeof unidadeControle !== 'string'
    ) {
      throw new ErroCadastroProduct(
        'Loja, categoria, nome e unidade de controle devem ser strings válidas',
        400,
        'PRODUCT_CAMPOS_OBRIGATORIOS_INVALIDOS'
      );
    }

    if (!mongoose.isValidObjectId(storeId)) {
      throw new ErroCadastroProduct('Loja inválida', 400, 'PRODUCT_STORE_INVALIDA');
    }

    if (!mongoose.isValidObjectId(categoriaId)) {
      throw new ErroCadastroProduct('Categoria inválida', 400, 'PRODUCT_CATEGORY_INVALIDA');
    }

    if (ativo !== undefined && ativo !== null && typeof ativo !== 'boolean') {
      throw new ErroCadastroProduct('Ativo deve ser um booleano válido', 400, 'PRODUCT_ATIVO_INVALIDO');
    }

    const nomeLimpo = nome.trim();
    const unidadeControleLimpa = unidadeControle.trim().toLowerCase();
    const codigoBarrasLimpo = textoOpcional(codigoBarras, 'Código de barras');
    const codigoBalancaPluLimpo = textoOpcional(
      codigoBalancaPlu,
      'Código de balança PLU'
    );
    const origemCadastroLimpa = textoOpcional(
      origemCadastro,
      'Origem do cadastro'
    )?.toLowerCase();
    const vidaUtilTipica = inteiroPositivoOpcional(
      vidaUtilTipicaDias,
      'Vida útil típica'
    );
    const antecedenciaPadrao = inteiroPositivoOpcional(
      antecedenciaPadraoDias,
      'Antecedência padrão'
    );
    const codigosFornecedorValidados = validarCodigosFornecedor(codigosFornecedor);

    if (!nomeLimpo || !unidadeControleLimpa) {
      throw new ErroCadastroProduct(
        'Nome e unidade de controle são obrigatórios',
        400,
        'PRODUCT_NOME_UNIDADE_OBRIGATORIOS'
      );
    }

    if (!codigoBarrasLimpo && !codigoBalancaPluLimpo) {
      throw new ErroCadastroProduct(
        'O produto deve ter código de barras ou código de balança PLU',
        400,
        'PRODUCT_IDENTIDADE_OBRIGATORIA'
      );
    }

    if (nomeLimpo.length > TAMANHO_MAX_NOME_PRODUCT) {
      throw new ErroCadastroProduct(
        `O nome do produto deve ter no máximo ${TAMANHO_MAX_NOME_PRODUCT} caracteres`,
        400,
        'PRODUCT_NOME_MUITO_LONGO'
      );
    }

    if (
      codigoBarrasLimpo &&
      codigoBarrasLimpo.length > TAMANHO_MAX_CODIGO_PRODUCT
    ) {
      throw new ErroCadastroProduct(
        `O código de barras deve ter no máximo ${TAMANHO_MAX_CODIGO_PRODUCT} caracteres`,
        400,
        'PRODUCT_CODIGO_BARRAS_MUITO_LONGO'
      );
    }

    if (
      codigoBalancaPluLimpo &&
      codigoBalancaPluLimpo.length > TAMANHO_MAX_CODIGO_PRODUCT
    ) {
      throw new ErroCadastroProduct(
        `O código de balança PLU deve ter no máximo ${TAMANHO_MAX_CODIGO_PRODUCT} caracteres`,
        400,
        'PRODUCT_CODIGO_BALANCA_PLU_MUITO_LONGO'
      );
    }

    if (unidadeControleLimpa.length > TAMANHO_MAX_UNIDADE_CONTROLE) {
      throw new ErroCadastroProduct(
        `A unidade de controle deve ter no máximo ${TAMANHO_MAX_UNIDADE_CONTROLE} caracteres`,
        400,
        'PRODUCT_UNIDADE_CONTROLE_MUITO_LONGA'
      );
    }

    if (
      origemCadastroLimpa &&
      origemCadastroLimpa.length > TAMANHO_MAX_ORIGEM_CADASTRO
    ) {
      throw new ErroCadastroProduct(
        `A origem do cadastro deve ter no máximo ${TAMANHO_MAX_ORIGEM_CADASTRO} caracteres`,
        400,
        'PRODUCT_ORIGEM_CADASTRO_MUITO_LONGA'
      );
    }

    const dadosValidados: CriarProductInputValidado = {
      storeId,
      categoriaId,
      nome: nomeLimpo,
      unidadeControle: unidadeControleLimpa,
    };

    if (codigoBarrasLimpo) {
      dadosValidados.codigoBarras = codigoBarrasLimpo;
    }

    if (codigoBalancaPluLimpo) {
      dadosValidados.codigoBalancaPlu = codigoBalancaPluLimpo;
    }

    if (codigosFornecedorValidados !== undefined) {
      dadosValidados.codigosFornecedor = codigosFornecedorValidados;
    }

    if (vidaUtilTipica === undefined) {
      throw new ErroCadastroProduct(
        'Vida útil típica é obrigatória para produto monitorado',
        400,
        'PRODUCT_VIDA_UTIL_OBRIGATORIA'
      );
    }

    if (antecedenciaPadrao !== undefined) {
      dadosValidados.antecedenciaPadraoDias = antecedenciaPadrao;
    }

    if (ativo !== undefined && ativo !== null) {
      dadosValidados.ativo = ativo;
    }

    if (origemCadastroLimpa) {
      dadosValidados.origemCadastro = origemCadastroLimpa;
    }

    return { sucesso: true, dados: dadosValidados };
  } catch (error) {
    if (error instanceof ErroCadastroProduct) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
};

//-------Listar Products

export function validarEntradaListarProduct(
  query: ListarProductQueryDTO
): ResultadoValidacaoProduct<ListarProductInputValidado> {
  try {
    const {
      storeId,
      busca,
      codigoBarras,
      codigoBalancaPlu,
      categoriaId,
      ativo,
      pagina,
      limite,
    } = query;

    if (typeof storeId !== 'string' || !storeId.trim()) {
      throw new ErroCadastroProduct(
        'Loja é obrigatória para listar produtos',
        400,
        'PRODUCT_STORE_OBRIGATORIA'
      );
    }

    const storeIdLimpo = storeId.trim();

    if (!mongoose.isValidObjectId(storeIdLimpo)) {
      throw new ErroCadastroProduct(
        'Loja inválida',
        400,
        'PRODUCT_STORE_INVALIDA'
      );
    }

    function inteiroDePaginacao(
      valor: unknown,
      campo: string,
      padrao: number,
      maximo?: number,
    ): number {
      if (valor === undefined || valor === null || valor === '') {
        return padrao;
      }

      const numero =
        typeof valor === 'number'
          ? valor
          : typeof valor === 'string'
            ? Number(valor)
            : NaN;

      if (!Number.isInteger(numero) || numero < 1) {
        throw new ErroCadastroProduct(
          `${campo} deve ser um número inteiro maior que zero`,
          400,
          'PRODUCT_PAGINACAO_INVALIDA',
        );
      }

      if (maximo !== undefined && numero > maximo) {
        throw new ErroCadastroProduct(
          `${campo} deve ser no máximo ${maximo}`,
          400,
          'PRODUCT_PAGINACAO_INVALIDA',
        );
      }

      return numero;
    }

    const dados: ListarProductInputValidado = {
      storeId: storeIdLimpo,
      pagina: inteiroDePaginacao(pagina, 'Página', 1),
      limite: inteiroDePaginacao(limite, 'Limite', 20, 100),
    };

    const camposTexto = [
      ['busca', busca],
      ['codigoBarras', codigoBarras],
      ['codigoBalancaPlu', codigoBalancaPlu],
      ['categoriaId', categoriaId],
    ] as const;

    for (const [campo, valor] of camposTexto) {
      if (valor === undefined || valor === null || valor === '') {
        continue;
      }

      if (typeof valor !== 'string') {
        throw new ErroCadastroProduct(
          `${campo} deve ser uma string válida`,
          400,
          'PRODUCT_FILTRO_INVALIDO'
        );
      }

      const valorLimpo = valor.trim();

      if (valorLimpo) {
        dados[campo] = valorLimpo;
      }
    }

    if (dados.categoriaId && !mongoose.isValidObjectId(dados.categoriaId)) {
      throw new ErroCadastroProduct(
        'Categoria inválida',
        400,
        'PRODUCT_CATEGORIA_INVALIDA'
      );
    }

    if (ativo !== undefined && ativo !== null && ativo !== '') {
      if (ativo === true || ativo === 'true') {
        dados.ativo = true;
      } else if (ativo === false || ativo === 'false') {
        dados.ativo = false;
      } else if (ativo === 'todos') {
        dados.ativo = 'todos';
      } else {
        throw new ErroCadastroProduct(
          'Ativo deve ser true, false ou todos',
          400,
          'PRODUCT_ATIVO_INVALIDO',
        );
      }
    }

    return { sucesso: true, dados };
  } catch (error) {
    if (error instanceof ErroCadastroProduct) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
};


//---------Validação de edição------
export function validarEntradaAtualizarProduct(id: unknown, corpo: AtualizarProductRequestDTO): ResultadoValidacaoProduct<AtualizarProductInputValidado> {
  try {
    if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
      throw new ErroCadastroProduct(
        'Produto inválido',
        400,
        'PRODUCT_ID_INVALIDO'
      );
    }

    const {
      storeId,
      categoriaId,
      codigoBarras,
      codigoBalancaPlu,
      nome,
      unidadeControle,
      codigosFornecedor,
      vidaUtilTipicaDias,
      antecedenciaPadraoDias,
      ativo,
    } = corpo;

    if (typeof storeId !== 'string' || !storeId.trim()) {
      throw new ErroCadastroProduct(
        'Loja é obrigatória para atualizar produto',
        400,
        'PRODUCT_STORE_OBRIGATORIA'
      );
    }

    const storeIdLimpo = storeId.trim();

    if (!mongoose.isValidObjectId(storeIdLimpo)) {
      throw new ErroCadastroProduct(
        'Loja inválida',
        400,
        'PRODUCT_STORE_INVALIDA'
      );
    }

    const dados: AtualizarProductInputValidado = {
      id,
      storeId: storeIdLimpo,
    };

    if (categoriaId !== undefined) {
      if (typeof categoriaId !== 'string' || !mongoose.isValidObjectId(categoriaId.trim())) {
        throw new ErroCadastroProduct(
          'Categoria inválida',
          400,
          'PRODUCT_CATEGORIA_INVALIDA'
        );
      }
      dados.categoriaId = categoriaId.trim();
    }

    const camposIdentidade = [
      ['codigoBarras', codigoBarras],
      ['codigoBalancaPlu', codigoBalancaPlu],
    ] as const;

    for (const [campo, valor] of camposIdentidade) {
      if (valor === undefined) continue;

      if (valor === null) {
        dados[campo] = null;
        continue;
      }

      if (typeof valor !== 'string' || !valor.trim()) {
        throw new ErroCadastroProduct(
          `${campo} deve ser uma string válida ou null`,
          400,
          'PRODUCT_IDENTIDADE_INVALIDA'
        );
      }

      dados[campo] = valor.trim();
    }

    if (nome !== undefined) {
      if (typeof nome !== 'string' || !nome.trim()) {
        throw new ErroCadastroProduct(
          'Nome deve ser uma string válida',
          400,
          'PRODUCT_NOME_INVALIDO'
        );
      }
      dados.nome = nome.trim();
    }

    if (unidadeControle !== undefined) {
      if (typeof unidadeControle !== 'string' || !unidadeControle.trim()) {
        throw new ErroCadastroProduct(
          'Unidade de controle deve ser uma string válida',
          400,
          'PRODUCT_UNIDADE_CONTROLE_INVALIDA'
        );
      }
      dados.unidadeControle = unidadeControle.trim();
    }

    if (codigosFornecedor !== undefined) {
      if (!Array.isArray(codigosFornecedor)) {
        throw new ErroCadastroProduct(
          'Códigos de fornecedor devem ser uma lista',
          400,
          'PRODUCT_CODIGOS_FORNECEDOR_INVALIDOS'
        );
      }
      dados.codigosFornecedor = codigosFornecedor as AtualizarProductInputValidado['codigosFornecedor'];
    }

    const camposNumero = [
      ['vidaUtilTipicaDias', vidaUtilTipicaDias],
      ['antecedenciaPadraoDias', antecedenciaPadraoDias],
    ] as const;

    for (const [campo, valor] of camposNumero) {
      if (valor === undefined) continue;

      if (campo === 'vidaUtilTipicaDias' && valor === null) {
        throw new ErroCadastroProduct(
          'Vida útil típica é obrigatória para produto monitorado',
          400,
          'PRODUCT_VIDA_UTIL_OBRIGATORIA'
        );
      }

      if (valor === null) {
        dados[campo] = null;
        continue;
      }

      if (
        typeof valor !== 'number' ||
        !Number.isInteger(valor) ||
        valor < 1
      ) {
        throw new ErroCadastroProduct(
          `${campo} deve ser um número inteiro maior que zero ou null`,
          400,
          'PRODUCT_REGRA_INVALIDA'
        );
      }

      dados[campo] = valor;
    }

    if (ativo !== undefined) {
      if (typeof ativo !== 'boolean') {
        throw new ErroCadastroProduct(
          'Ativo deve ser um booleano válido',
          400,
          'PRODUCT_ATIVO_INVALIDO'
        );
      }
      dados.ativo = ativo;
    }

    return { sucesso: true, dados };
  } catch (error) {
    if (error instanceof ErroCadastroProduct) {
      return { sucesso: false, erro: error };
    }

    throw error;
  }
}