import mongoose from 'mongoose';
import { ReceivingImportModel } from '../../models/ReceivingImport.js';
import { validarLinhaRecebimento } from '../../validators/recebimento.validator.js';
import { criarBatch } from './criarBatch.js';
import type { ILinhaReceivingImport } from '../../types/receiving-import.types.js';

interface IniciarImportacaoRecebimentoInput {
  storeId: string;
  linhas: Record<string, unknown>[];
  usuarioId: string;
}

function linhaVazia(linha: Record<string, unknown>): boolean {
  return Object.values(linha).every(
    (valor) => valor === '' || valor === null || valor === undefined,
  );
}

async function processarImportacaoRecebimento(
  importacaoId: string,
  input: IniciarImportacaoRecebimentoInput,
): Promise<void> {
  const importacao = await ReceivingImportModel.findById(importacaoId);
  if (!importacao) return;

  importacao.status = 'processando';
  await importacao.save();

  const linhas: ILinhaReceivingImport[] = [];
  let aceitos = 0;
  let rejeitados = 0;

  try {
    for (let indice = 0; indice < input.linhas.length; indice += 1) {
      const numeroLinha = indice + 2;

      try {
        const linhaValidada = validarLinhaRecebimento(input.linhas[indice]);
        const batch = await criarBatch({
          storeId: input.storeId,
          linha: linhaValidada,
          usuarioId: input.usuarioId,
          receivingImportId: importacaoId,
          linhaOrigem: numeroLinha,
        });

        aceitos += 1;
        linhas.push({
          linha: numeroLinha,
          resultado: 'aceito',
          batchId: batch._id.toString(),
        });
      } catch (erro) {
        rejeitados += 1;
        linhas.push({
          linha: numeroLinha,
          resultado: 'rejeitado',
          motivo:
            erro instanceof Error
              ? erro.message
              : 'Linha rejeitada sem motivo identificado.',
        });
      }

      importacao.linhaAtual = indice + 1;
      importacao.aceitos = aceitos;
      importacao.rejeitados = rejeitados;
      importacao.percentual =
        importacao.totalLinhas === 0
          ? 100
          : Math.round(((indice + 1) / importacao.totalLinhas) * 100);
      importacao.linhas = linhas;

      if ((indice + 1) % 10 === 0 || indice + 1 === input.linhas.length) {
        await importacao.save();
      }
    }

    importacao.status = 'concluida';
    importacao.percentual = 100;
    await importacao.save();
  } catch (erro) {
    importacao.status = 'erro';
    importacao.erro =
      erro instanceof Error ? erro.message : 'Erro ao processar importação.';
    await importacao.save();
  }
}

export async function iniciarImportacaoRecebimento(
  input: IniciarImportacaoRecebimentoInput,
) {
  const linhas = input.linhas.filter((linha) => !linhaVazia(linha));

  const importacao = await ReceivingImportModel.create({
    storeId: input.storeId,
    status: 'pendente',
    totalLinhas: linhas.length,
    linhaAtual: 0,
    aceitos: 0,
    rejeitados: 0,
    percentual: 0,
    linhas: [],
    criadoPor: new mongoose.Types.ObjectId(input.usuarioId),
    atualizadoPor: new mongoose.Types.ObjectId(input.usuarioId),
  });

  void processarImportacaoRecebimento(importacao._id.toString(), {
    ...input,
    linhas,
  });

  return importacao;
}