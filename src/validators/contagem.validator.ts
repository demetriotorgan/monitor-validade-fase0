import mongoose from 'mongoose';
import type { RegistrarContagemInputValidado, RegistrarContagemRequestDTO } from '../dtos/contagem.dto.js';
import { ErroContagem } from '../erros/contagem.erros.js';

export type ResultadoValidacaoContagem<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroContagem };

export function validarEntradaRegistrarContagem(
  corpo: RegistrarContagemRequestDTO,
): ResultadoValidacaoContagem<RegistrarContagemInputValidado> {
  try {
    const { storeId, codigoUnico, tipo, motivo, quantidadeContada, confirmarAcimaPossivel, idempotenciaChave } = corpo;
    if (typeof storeId !== 'string' || typeof codigoUnico !== 'string' || typeof idempotenciaChave !== 'string') {
      throw new ErroContagem('Loja, código único e chave de idempotência são obrigatórios', 400, 'CONTAGEM_CAMPOS_OBRIGATORIOS');
    }
    if (!mongoose.isValidObjectId(storeId.trim())) {
      throw new ErroContagem('Loja inválida', 400, 'CONTAGEM_ID_INVALIDO');
    }
    if (tipo !== 'recomendada' && tipo !== 'intencional') {
      throw new ErroContagem('Tipo de contagem inválido', 400, 'CONTAGEM_TIPO_INVALIDO');
    }
    if (tipo === 'intencional' && (typeof motivo !== 'string' || !motivo.trim())) {
      throw new ErroContagem('Contagem intencional exige motivo', 400, 'CONTAGEM_MOTIVO_OBRIGATORIO');
    }
    if (typeof quantidadeContada !== 'number' || !Number.isFinite(quantidadeContada) || quantidadeContada < 0) {
      throw new ErroContagem('Quantidade contada deve ser zero ou maior', 400, 'CONTAGEM_QUANTIDADE_INVALIDA');
    }
    return {
      sucesso: true,
      dados: {
        storeId: storeId.trim(),
        codigoUnico: codigoUnico.trim().toUpperCase(),
        tipo,
        motivo: typeof motivo === 'string' && motivo.trim() ? motivo.trim() : undefined,
        quantidadeContada,
        confirmarAcimaPossivel: confirmarAcimaPossivel === true,
        idempotenciaChave: idempotenciaChave.trim(),
      },
    };
  } catch (error) {
    if (error instanceof ErroContagem) return { sucesso: false, erro: error };
    throw error;
  }
}