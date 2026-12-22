import mongoose from 'mongoose';
import type { RegistrarSaidaInputValidado, RegistrarSaidaRequestDTO } from '../dtos/movimento.dto.js';
import { ErroMovimento } from '../erros/movimento.erros.js';

export type ResultadoValidacaoMovimento<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroMovimento };

export function validarEntradaRegistrarSaida(
  corpo: RegistrarSaidaRequestDTO
): ResultadoValidacaoMovimento<RegistrarSaidaInputValidado> {
  try {
    const { storeId, codigoUnico, gondolaId, quantidade, idempotenciaChave } = corpo;
    if (
      typeof storeId !== 'string' ||
      typeof codigoUnico !== 'string' ||
      typeof gondolaId !== 'string' ||
      typeof idempotenciaChave !== 'string'
    ) {
      throw new ErroMovimento('Loja, código único, gôndola e chave de idempotência são obrigatórios', 400, 'MOVIMENTO_CAMPOS_OBRIGATORIOS');
    }
    if (!mongoose.isValidObjectId(storeId.trim()) || !mongoose.isValidObjectId(gondolaId.trim())) {
      throw new ErroMovimento('Loja ou gôndola inválida', 400, 'MOVIMENTO_ID_INVALIDO');
    }
    if (typeof quantidade !== 'number' || !Number.isFinite(quantidade) || quantidade <= 0) {
      throw new ErroMovimento('Quantidade deve ser maior que zero', 400, 'MOVIMENTO_QUANTIDADE_INVALIDA');
    }
    return {
      sucesso: true,
      dados: {
        storeId: storeId.trim(),
        codigoUnico: codigoUnico.trim().toUpperCase(),
        gondolaId: gondolaId.trim(),
        quantidade,
        idempotenciaChave: idempotenciaChave.trim(),
      },
    };
  } catch (error) {
    if (error instanceof ErroMovimento) return { sucesso: false, erro: error };
    throw error;
  }
};

export function validarEntradaConsultarDerivados(
  query: { storeId?: unknown; codigoUnico?: unknown }
): ResultadoValidacaoMovimento<{ storeId: string; codigoUnico: string }> {
  try {
    const { storeId, codigoUnico } = query;
    if (typeof storeId !== 'string' || typeof codigoUnico !== 'string') {
      throw new ErroMovimento('Loja e código único são obrigatórios', 400, 'MOVIMENTO_CAMPOS_OBRIGATORIOS');
    }
    if (!mongoose.isValidObjectId(storeId.trim())) {
      throw new ErroMovimento('Loja inválida', 400, 'MOVIMENTO_ID_INVALIDO');
    }
    return { sucesso: true, dados: { storeId: storeId.trim(), codigoUnico: codigoUnico.trim().toUpperCase() } };
  } catch (error) {
    if (error instanceof ErroMovimento) return { sucesso: false, erro: error };
    throw error;
  }
}