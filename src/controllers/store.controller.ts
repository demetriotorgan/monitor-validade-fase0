import type { NextFunction, Request, Response } from 'express';
import { traduzirErroStore } from '../erros/store.erros.js';
import { mapearParaStoreResponseDTO } from '../mappers/store.mapper.js';
import { criarStore as criarStoreService } from '../services/store/criarStore.js';
import { validarEntradaCriarStore } from '../validators/store.validator.js';

export async function criarStore(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultadoValidacao = validarEntradaCriarStore(req.body ?? {});

    if (!resultadoValidacao.sucesso) {
      throw resultadoValidacao.erro;
    }

    const novaStore = await criarStoreService(resultadoValidacao.dados);

    res.status(201).json({
      sucesso: true,
      mensagem: 'Loja criada com sucesso',
      dados: mapearParaStoreResponseDTO(novaStore),
    });
  } catch (error) {
    next(traduzirErroStore(error));
  }
}