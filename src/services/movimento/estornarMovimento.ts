import type { EstornarMovimentoInputValidado } from '../../dtos/movimento.dto.js';
import { ErroMovimento } from '../../erros/movimento.erros.js';
import { MovimentoModel } from '../../models/Movimento.js';

export async function estornarMovimento(dados: EstornarMovimentoInputValidado, usuarioId: string) {
  const existente = await MovimentoModel.findOne({
    storeId: dados.storeId,
    idempotenciaChave: dados.idempotenciaChave,
  });
  if (existente) return existente;

  const original = await MovimentoModel.findOne({
    _id: dados.movimentoId,
    storeId: dados.storeId,
  });
  if (!original) {
    throw new ErroMovimento('Movimento não encontrado nesta loja', 404, 'MOVIMENTO_NAO_ENCONTRADO');
  }
  if (original.tipo === 'estorno') {
    throw new ErroMovimento('Estorno não pode ser estornado', 409, 'MOVIMENTO_ESTORNO_DE_ESTORNO');
  }
  const jaEstornado = await MovimentoModel.findOne({
    storeId: dados.storeId,
    movimentoOriginalId: original._id,
    tipo: 'estorno',
  });
  if (jaEstornado) {
    throw new ErroMovimento('Movimento já foi estornado', 409, 'MOVIMENTO_JA_ESTORNADO');
  }

  try {
    return await MovimentoModel.create({
      storeId: dados.storeId,
      batchId: original.batchId,
      codigoUnico: original.codigoUnico,
      categoriaId: original.categoriaId,
      categoriaNomeSnapshot: original.categoriaNomeSnapshot,
      tipo: 'estorno',
      quantidade: original.quantidade,
      quantidadeInicialSnapshot: original.quantidadeInicialSnapshot,
      sinal: original.sinal === 'menos' ? 'mais' : 'menos',
      unidadeSnapshot: original.unidadeSnapshot,
      motivo: dados.motivo,
      movimentoOriginalId: original._id,
      idempotenciaChave: dados.idempotenciaChave,
      criadoPor: usuarioId,
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 11000) {
      const originalIdempotente = await MovimentoModel.findOne({
        storeId: dados.storeId,
        idempotenciaChave: dados.idempotenciaChave,
      });
      if (originalIdempotente) return originalIdempotente;
    }
    throw error;
  }
}