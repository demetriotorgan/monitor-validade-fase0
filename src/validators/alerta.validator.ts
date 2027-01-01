import mongoose from 'mongoose';
import type {
  EncerrarAlertaInputValidado,
  EncerrarAlertaRequestDTO,
  RegistrarAcaoAlertaInputValidado,
  RegistrarAcaoAlertaRequestDTO,
} from '../dtos/alerta.dto.js';
import { ErroAlerta } from '../erros/alerta.erros.js';
import type { DesfechoAlerta, TipoAcaoAlerta } from '../types/alerta.types.js';

export type ResultadoValidacaoAlerta<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: ErroAlerta };

const TIPOS_ACAO: TipoAcaoAlerta[] = [
  'assumiu',
  'remarcacao',
  'exposicao',
  'contagem',
  'perda',
  'observacao',
];

const DESFECHOS: DesfechoAlerta[] = [
  'vendido-ou-esgotado',
  'perda',
  'vencido',
  'recolhido-fornecedor',
  'outro',
];

function numeroOpcional(valor: unknown, campo: string): number | undefined {
  if (valor === undefined || valor === null) return undefined;
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) {
    throw new ErroAlerta(`${campo} deve ser zero ou maior`, 400, 'ALERTA_NUMERO_INVALIDO');
  }
  return valor;
}

function textoOpcional(valor: unknown): string | undefined {
  return typeof valor === 'string' && valor.trim() ? valor.trim() : undefined;
}

export function validarEntradaRegistrarAcaoAlerta(
  corpo: RegistrarAcaoAlertaRequestDTO,
): ResultadoValidacaoAlerta<RegistrarAcaoAlertaInputValidado> {
  try {
    const { storeId, alertaId, tipo, idempotenciaChave } = corpo;
    if (
      typeof storeId !== 'string' ||
      typeof alertaId !== 'string' ||
      typeof idempotenciaChave !== 'string' ||
      !idempotenciaChave.trim()
    ) {
      throw new ErroAlerta(
        'Loja, alerta e chave de idempotência são obrigatórios',
        400,
        'ALERTA_CAMPOS_OBRIGATORIOS',
      );
    }
    if (!mongoose.isValidObjectId(storeId.trim()) || !mongoose.isValidObjectId(alertaId.trim())) {
      throw new ErroAlerta('Loja ou alerta inválido', 400, 'ALERTA_ID_INVALIDO');
    }
    if (typeof tipo !== 'string' || !TIPOS_ACAO.includes(tipo as TipoAcaoAlerta)) {
      throw new ErroAlerta('Tipo de ação inválido', 400, 'ALERTA_ACAO_TIPO_INVALIDO');
    }
    const observacao = textoOpcional(corpo.observacao);
    if (tipo === 'observacao' && !observacao) {
      throw new ErroAlerta('Observação exige texto', 400, 'ALERTA_OBSERVACAO_OBRIGATORIA');
    }
    const contagemId = textoOpcional(corpo.contagemId);
    const perdaId = textoOpcional(corpo.perdaId);
    if (tipo === 'contagem' && (!contagemId || !mongoose.isValidObjectId(contagemId))) {
      throw new ErroAlerta('Ação contagem exige a contagem registrada', 400, 'ALERTA_CONTAGEM_OBRIGATORIA');
    }
    if (tipo === 'perda' && (!perdaId || !mongoose.isValidObjectId(perdaId))) {
      throw new ErroAlerta('Ação perda exige a perda registrada', 400, 'ALERTA_PERDA_OBRIGATORIA');
    }
    return {
      sucesso: true,
      dados: {
        storeId: storeId.trim(),
        alertaId: alertaId.trim(),
        tipo: tipo as TipoAcaoAlerta,
        quantidadeAfetada: numeroOpcional(corpo.quantidadeAfetada, 'Quantidade afetada'),
        precoAntes: numeroOpcional(corpo.precoAntes, 'Preço antes'),
        precoDepois: numeroOpcional(corpo.precoDepois, 'Preço depois'),
        contagemId,
        perdaId,
        observacao,
        idempotenciaChave: idempotenciaChave.trim(),
      },
    };
  } catch (error) {
    if (error instanceof ErroAlerta) return { sucesso: false, erro: error };
    throw error;
  }
}

export function validarEntradaEncerrarAlerta(
  corpo: EncerrarAlertaRequestDTO,
): ResultadoValidacaoAlerta<EncerrarAlertaInputValidado> {
  try {
    const { storeId, alertaId, desfecho } = corpo;
    if (typeof storeId !== 'string' || typeof alertaId !== 'string') {
      throw new ErroAlerta('Loja e alerta são obrigatórios', 400, 'ALERTA_CAMPOS_OBRIGATORIOS');
    }
    if (!mongoose.isValidObjectId(storeId.trim()) || !mongoose.isValidObjectId(alertaId.trim())) {
      throw new ErroAlerta('Loja ou alerta inválido', 400, 'ALERTA_ID_INVALIDO');
    }
    if (typeof desfecho !== 'string' || !DESFECHOS.includes(desfecho as DesfechoAlerta)) {
      throw new ErroAlerta('Desfecho inválido', 400, 'ALERTA_DESFECHO_INVALIDO');
    }
    const observacao = textoOpcional(corpo.observacao);
    if (desfecho === 'outro' && !observacao) {
      throw new ErroAlerta(
        'Desfecho outro exige observação',
        400,
        'ALERTA_OBSERVACAO_OBRIGATORIA',
      );
    }
    return {
      sucesso: true,
      dados: {
        storeId: storeId.trim(),
        alertaId: alertaId.trim(),
        desfecho: desfecho as DesfechoAlerta,
        observacao,
      },
    };
  } catch (error) {
    if (error instanceof ErroAlerta) return { sucesso: false, erro: error };
    throw error;
  }
}