import type { NextFunction, Request, Response } from 'express';
import { traduzirErroContagem } from '../erros/contagem.erros.js';
import { contagemParaDTO } from '../mappers/contagem.mapper.js';
import { registrarContagem } from '../services/contagem/registrarContagem.js';
import { validarEntradaRegistrarContagem } from '../validators/contagem.validator.js';

export async function registrarContagemController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaRegistrarContagem(req.body ?? {});
    if (!resultado.sucesso) throw resultado.erro;
    const contagem = await registrarContagem(resultado.dados, req.usuario!.id);
    res.status(201).json({ sucesso: true, mensagem: 'Contagem registrada com sucesso', dados: contagemParaDTO(contagem) });
  } catch (error) {
    next(traduzirErroContagem(error));
  }
}