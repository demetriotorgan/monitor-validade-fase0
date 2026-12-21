import type { RegistrarSaidaInputValidado } from '../../dtos/movimento.dto.js';
import { ErroMovimento } from '../../erros/movimento.erros.js';
import { BatchModel } from '../../models/Batch.js';
import { GondolaModel } from '../../models/Gondola.js';
import { MovimentoModel } from '../../models/Movimento.js';
import { calcularEstoqueCerto } from './calcularEstoqueCerto.js'; 

function hojeSaoPaulo(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

export async function registrarSaida(dados: RegistrarSaidaInputValidado, usuarioId: string) {
  const existente = await MovimentoModel.findOne({
    storeId: dados.storeId,
    idempotenciaChave: dados.idempotenciaChave,
  });
  if (existente) return existente;

  const lote = await BatchModel.findOne({
    storeId: dados.storeId,
    codigoUnico: dados.codigoUnico,
    ativo: true,
  });
  if (!lote) {
    throw new ErroMovimento('Lote não encontrado ou excluído para este código único', 404, 'MOVIMENTO_LOTE_NAO_ENCONTRADO');
  }
  if (lote.validade < hojeSaoPaulo()) {
    throw new ErroMovimento('Lote vencido não pode sair para a gôndola; registre perda', 409, 'MOVIMENTO_LOTE_VENCIDO');
  }
  if (lote.unidadeControleSnapshot !== 'kg' && !Number.isInteger(dados.quantidade)) {
    throw new ErroMovimento('Quantidade deve ser inteira nesta unidade de controle', 400, 'MOVIMENTO_QUANTIDADE_DECIMAL');
  }

  const gondola = await GondolaModel.findOne({ _id: dados.gondolaId, storeId: dados.storeId });
  if (!gondola) throw new ErroMovimento('Gôndola não encontrada nesta loja', 404, 'MOVIMENTO_GONDOLA_NAO_ENCONTRADA');
  if (!gondola.ativo) throw new ErroMovimento('Saída só para gôndola ativa', 409, 'MOVIMENTO_GONDOLA_INATIVA');

  const estoqueCerto = await calcularEstoqueCerto(dados.storeId, lote._id.toString(), lote.quantidadeRecebida);
  if (dados.quantidade > estoqueCerto) {
    throw new ErroMovimento(`Quantidade maior que o estoque certo (${estoqueCerto})`, 409, 'MOVIMENTO_ACIMA_ESTOQUE');
  }

  try {
    return await MovimentoModel.create({
      storeId: dados.storeId,
      batchId: lote._id,
      codigoUnico: lote.codigoUnico,
      gondolaId: gondola._id,
      gondolaNomeSnapshot: gondola.nome,
      tipo: 'saida',
      quantidade: dados.quantidade,
      sinal: 'menos',
      unidadeSnapshot: lote.unidadeControleSnapshot,
      idempotenciaChave: dados.idempotenciaChave,
      criadoPor: usuarioId,
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 11000) {
      const original = await MovimentoModel.findOne({
        storeId: dados.storeId,
        idempotenciaChave: dados.idempotenciaChave,
      });
      if (original) return original;
    }
    throw error;
  }
}