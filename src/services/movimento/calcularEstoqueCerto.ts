import { MovimentoModel } from '../../models/Movimento.js';

export async function calcularEstoqueCerto(
  storeId: string,
  batchId: string,
  quantidadeRecebida: number
): Promise<number> {
  const movimentos = await MovimentoModel.find({ storeId, batchId }).lean();
  let estoque = quantidadeRecebida;
  for (const movimento of movimentos) {
    // Saída tira do estoque; retorno devolve; ajuste e estorno seguem o sinal gravado.
    if (movimento.tipo === 'saida') estoque -= movimento.quantidade;
    else if (movimento.tipo === 'retorno') estoque += movimento.quantidade;
    else estoque += movimento.sinal === 'mais' ? movimento.quantidade : -movimento.quantidade;
  }
  return estoque;
}