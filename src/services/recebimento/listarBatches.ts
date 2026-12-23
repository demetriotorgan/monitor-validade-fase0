import { BatchModel } from '../../models/Batch.js';
import { ProductModel } from '../../models/Product.js';

interface ListarBatchesInput {
  storeId: string;
  codigoUnico?: string;
  busca?: string;
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listarBatches({ storeId, codigoUnico, busca }: ListarBatchesInput) {
  const filtro: Record<string, unknown> = { storeId, ativo: true };

  if (codigoUnico) {
    filtro.codigoUnico = codigoUnico.trim().toUpperCase();
  } else if (busca?.trim()) {
    const trecho = new RegExp(escaparRegex(busca.trim()), 'i');

    const produtos = await ProductModel.find({
      storeId,
      $or: [
        { nome: trecho },
        { codigoBarras: busca.trim() },
        { codigoBalancaPlu: busca.trim() },
      ],
    }).select('_id');

    filtro.$or = [
      { lote: trecho },
      { codigoUnico: trecho },
      { productId: { $in: produtos.map((p) => p._id) } },
    ];
  }

  return BatchModel.find(filtro)
    .sort({ validade: 1, criadoEm: 1 })
    .populate('productId', 'nome codigoBarras codigoBalancaPlu categoriaId');
}