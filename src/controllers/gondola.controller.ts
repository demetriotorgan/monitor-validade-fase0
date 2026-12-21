import type { NextFunction, Request, Response } from 'express';
import { traduzirErroGondola } from '../erros/gondola.erros.js';
import { validarEntradaListarGondola, validarEntradaSalvarGondola } from '../validators/gondola.validator.js';
import { listarGondolaPorLoja } from '../services/gondola/listarGondolaPorLoja.js';
import { criarGondola } from '../services/gondola/criarGondola.js';
import { mapearParaGondolaListItemDTO, mapearParaGondolaResponseDTO } from '../mappers/gondola.mapper.js';

export async function salvarGondola(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaSalvarGondola(req.body ?? {});
    if (!resultado.sucesso) throw resultado.erro;
    const nova = await criarGondola(resultado.dados, req.usuario!.id);
    res.status(201).json({ sucesso: true, mensagem: 'Gôndola criada com sucesso', dados: mapearParaGondolaResponseDTO(nova) });
  } catch (error) {
    next(traduzirErroGondola(error));
  }
}

export async function listarGondola(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaListarGondola(req.query);
    if (!resultado.sucesso) throw resultado.erro;
    const gondolas = await listarGondolaPorLoja(resultado.dados);
    res.status(200).json({ sucesso: true, dados: gondolas.map(mapearParaGondolaListItemDTO) });
  } catch (error) {
    next(traduzirErroGondola(error));
  }
}