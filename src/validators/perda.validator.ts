import mongoose from 'mongoose';
import type { RegistrarPerdaInputValidado, RegistrarPerdaRequestDTO } from '../dtos/perda.dto.js';
import { ErroPerda } from '../erros/perda.erros.js';

export type ResultadoValidacaoPerda<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroPerda };

function textoOpcional(valor: unknown): string | undefined {
  return typeof valor === 'string' && valor.trim() ? valor.trim() : undefined;
}

export function validarEntradaRegistrarPerda(
  corpo: RegistrarPerdaRequestDTO
): ResultadoValidacaoPerda<RegistrarPerdaInputValidado> {
  try {
    const { storeId, codigoBarras, codigoBalancaPlu, codigoUnico, quantidade, valorUnitario, motivo, idempotenciaChave } = corpo;
    if (
      typeof storeId !== 'string' ||
      typeof motivo !== 'string' ||
      !motivo.trim() ||
      typeof idempotenciaChave !== 'string'
    ) {
      throw new ErroPerda('Loja, motivo e chave de idempotência são obrigatórios', 400, 'PERDA_CAMPOS_OBRIGATORIOS');
    }
    if (!mongoose.isValidObjectId(storeId.trim())) {
      throw new ErroPerda('Loja inválida', 400, 'PERDA_ID_INVALIDO');
    }
    for (const [nome, valor] of [['Código de barras', codigoBarras], ['PLU', codigoBalancaPlu], ['Código único', codigoUnico]] as const) {
      if (valor !== undefined && typeof valor !== 'string') {
        throw new ErroPerda(`${nome} inválido`, 400, 'PERDA_CODIGO_INVALIDO');
      }
    }
    if (typeof quantidade !== 'number' || !Number.isFinite(quantidade) || quantidade <= 0) {
      throw new ErroPerda('Quantidade deve ser maior que zero', 400, 'PERDA_QUANTIDADE_INVALIDA');
    }
    if (valorUnitario !== undefined && (typeof valorUnitario !== 'number' || !Number.isFinite(valorUnitario) || valorUnitario <= 0)) {
      throw new ErroPerda('Valor unitário deve ser maior que zero', 400, 'PERDA_VALOR_INVALIDO');
    }
    return {
      sucesso: true,
      dados: {
        storeId: storeId.trim(),
        codigoBarras: textoOpcional(codigoBarras),
        codigoBalancaPlu: textoOpcional(codigoBalancaPlu),
        codigoUnico: textoOpcional(codigoUnico)?.toUpperCase(),
        quantidade,
        valorUnitario: typeof valorUnitario === 'number' ? valorUnitario : undefined,
        motivo: motivo.trim(),
        idempotenciaChave: idempotenciaChave.trim(),
      },
    };
  } catch (error) {
    if (error instanceof ErroPerda) return { sucesso: false, erro: error };
    throw error;
  }
}