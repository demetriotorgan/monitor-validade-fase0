import mongoose from 'mongoose';
import type { GondolaListItemDTO, GondolaResponseDTO, SalvarGondolaInputValidado } from '../dtos/gondola.dto.js';
import type { IGondolaDocument } from '../models/Gondola.js';
import type { ICriarGondola } from '../types/gondola.types.js';

export function mapearParaCriarGondola(dados: SalvarGondolaInputValidado): ICriarGondola {
  const gondola: ICriarGondola = {
    storeId: new mongoose.Types.ObjectId(dados.storeId),
    nome: dados.nome,
  };
  if (dados.categoriaId !== undefined) {
    gondola.categoriaId = new mongoose.Types.ObjectId(dados.categoriaId);
  }
  if (dados.ativo !== undefined) gondola.ativo = dados.ativo;
  return gondola;
}

export function mapearParaGondolaResponseDTO(gondola: IGondolaDocument): GondolaResponseDTO {
  const resposta: GondolaResponseDTO = {
    _id: gondola._id.toString(),
    storeId: gondola.storeId.toString(),
    nome: gondola.nome,
    ativo: gondola.ativo,
    criadoEm: gondola.criadoEm!.toISOString(),
    atualizadoEm: gondola.atualizadoEm!.toISOString(),
    criadoPor: gondola.criadoPor?.toString(),
    atualizadoPor: gondola.atualizadoPor?.toString(),
  };
  if (gondola.categoriaId !== undefined) resposta.categoriaId = gondola.categoriaId.toString();
  return resposta;
}

export function mapearParaGondolaListItemDTO(gondola: IGondolaDocument): GondolaListItemDTO {
  const item: GondolaListItemDTO = {
    _id: gondola._id.toString(),
    storeId: gondola.storeId.toString(),
    nome: gondola.nome,
    ativo: gondola.ativo,
  };
  if (gondola.categoriaId !== undefined) item.categoriaId = gondola.categoriaId.toString();
  return item;
}