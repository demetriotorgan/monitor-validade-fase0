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
    const { storeId, codigoUnico, quantidade, idempotenciaChave, confirmarDuplicidade } = corpo;
    if (
      typeof storeId !== 'string' ||
      typeof codigoUnico !== 'string' ||      
      typeof idempotenciaChave !== 'string'
    ) {
      throw new ErroMovimento('Loja, código único e chave de idempotência são obrigatórios', 400, 'MOVIMENTO_CAMPOS_OBRIGATORIOS');
    }
    if (!mongoose.isValidObjectId(storeId.trim())) {
      throw new ErroMovimento('Loja inválida', 400, 'MOVIMENTO_ID_INVALIDO');
    }
    if (typeof quantidade !== 'number' || !Number.isFinite(quantidade) || quantidade <= 0) {
      throw new ErroMovimento('Quantidade deve ser maior que zero', 400, 'MOVIMENTO_QUANTIDADE_INVALIDA');
    }
    return {
      sucesso: true,
      dados: {
        storeId: storeId.trim(),
        codigoUnico: codigoUnico.trim().toUpperCase(),        
        quantidade,
        idempotenciaChave: idempotenciaChave.trim(),
        confirmarDuplicidade: confirmarDuplicidade === true,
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
};

export function validarEntradaEstornarMovimento(
  corpo: { storeId?: unknown; movimentoId?: unknown; motivo?: unknown; idempotenciaChave?: unknown }
): ResultadoValidacaoMovimento<{ storeId: string; movimentoId: string; motivo: string; idempotenciaChave: string }> {
  try {
    const { storeId, movimentoId, motivo, idempotenciaChave } = corpo;
    if (
      typeof storeId !== 'string' ||
      typeof movimentoId !== 'string' ||
      typeof motivo !== 'string' ||
      !motivo.trim() ||
      typeof idempotenciaChave !== 'string'
    ) {
      throw new ErroMovimento('Loja, movimento, motivo e chave de idempotência são obrigatórios', 400, 'MOVIMENTO_CAMPOS_OBRIGATORIOS');
    }
    if (!mongoose.isValidObjectId(storeId.trim()) || !mongoose.isValidObjectId(movimentoId.trim())) {
      throw new ErroMovimento('Loja ou movimento inválido', 400, 'MOVIMENTO_ID_INVALIDO');
    }
    return {
      sucesso: true,
      dados: {
        storeId: storeId.trim(),
        movimentoId: movimentoId.trim(),
        motivo: motivo.trim(),
        idempotenciaChave: idempotenciaChave.trim(),
      },
    };
  } catch (error) {
    if (error instanceof ErroMovimento) return { sucesso: false, erro: error };
    throw error;
  }
}

export function validarEntradaAjustarEstoque(
  corpo: { storeId?: unknown; codigoUnico?: unknown; quantidade?: unknown; sinal?: unknown; motivo?: unknown; idempotenciaChave?: unknown }
): ResultadoValidacaoMovimento<{ storeId: string; codigoUnico: string; quantidade: number; sinal: 'mais' | 'menos'; motivo: string; idempotenciaChave: string }> {
  try {
    const { storeId, codigoUnico, quantidade, sinal, motivo, idempotenciaChave } = corpo;
    if (
      typeof storeId !== 'string' ||
      typeof codigoUnico !== 'string' ||
      typeof motivo !== 'string' ||
      !motivo.trim() ||
      typeof idempotenciaChave !== 'string'
    ) {
      throw new ErroMovimento('Loja, código único, motivo e chave de idempotência são obrigatórios', 400, 'MOVIMENTO_CAMPOS_OBRIGATORIOS');
    }
    if (!mongoose.isValidObjectId(storeId.trim())) {
      throw new ErroMovimento('Loja inválida', 400, 'MOVIMENTO_ID_INVALIDO');
    }
    if (typeof quantidade !== 'number' || !Number.isFinite(quantidade) || quantidade <= 0) {
      throw new ErroMovimento('Quantidade deve ser maior que zero', 400, 'MOVIMENTO_QUANTIDADE_INVALIDA');
    }
    if (sinal !== 'mais' && sinal !== 'menos') {
      throw new ErroMovimento('Sinal deve ser mais ou menos', 400, 'MOVIMENTO_SINAL_INVALIDO');
    }
    return {
      sucesso: true,
      dados: {
        storeId: storeId.trim(),
        codigoUnico: codigoUnico.trim().toUpperCase(),
        quantidade,
        sinal,
        motivo: motivo.trim(),
        idempotenciaChave: idempotenciaChave.trim(),
      },
    };
  } catch (error) {
    if (error instanceof ErroMovimento) return { sucesso: false, erro: error };
    throw error;
  }
}