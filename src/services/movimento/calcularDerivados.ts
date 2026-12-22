import { MovimentoModel } from '../../models/Movimento.js';

export interface EsperancaGondola {
    gondolaId: string;
    gondolaNomeSnapshot: string;
    quantidade: number;
}

export interface DerivadosLote {
    estoqueCerto: number;
    esperancas: EsperancaGondola[];
    zeroEmEstoque: boolean;
}

export async function calcularDerivados(storeId: string, batchId: string, quantidadeRecebida: number): Promise<DerivadosLote> {

    const movimentos = await MovimentoModel.find({ storeId, batchId }).sort({ criadoEm: 1 }).lean();

    let estoqueCerto = quantidadeRecebida;
    const esperancaPorGondola = new Map<string, EsperancaGondola>();

    for (const movimento of movimentos) {
        if (movimento.tipo === 'saida') estoqueCerto -= movimento.quantidade;
        else if (movimento.tipo === 'retorno') estoqueCerto += movimento.quantidade;
        else estoqueCerto += movimento.sinal === 'mais' ? movimento.quantidade : -movimento.quantidade;

        if (movimento.gondolaId) {
            const chave = movimento.gondolaId.toString();
            const atual = esperancaPorGondola.get(chave) ?? {
                gondolaId: chave,
                gondolaNomeSnapshot: movimento.gondolaNomeSnapshot ?? '',
                quantidade: 0,
            };
            if (movimento.tipo === 'saida') atual.quantidade += movimento.quantidade;
            else if (movimento.tipo === 'retorno') atual.quantidade -= movimento.quantidade;
            else if (movimento.tipo === 'estorno') {
                atual.quantidade += movimento.sinal === 'mais' ? -movimento.quantidade : movimento.quantidade;
            }
            if (movimento.gondolaNomeSnapshot) atual.gondolaNomeSnapshot = movimento.gondolaNomeSnapshot;
            esperancaPorGondola.set(chave, atual);
        }
    }

    return {
        estoqueCerto,
        esperancas: [...esperancaPorGondola.values()].filter((e) => e.quantidade !== 0),
        zeroEmEstoque: estoqueCerto === 0,
    };
}