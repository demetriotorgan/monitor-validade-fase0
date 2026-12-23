import type { NextFunction, Request, Response } from 'express';
import { traduzirErroPerda } from '../erros/perda.erros.js';
import { mapearParaPerdaResponseDTO } from '../mappers/perda.mapper.js';
import { registrarPerda } from '../services/perda/registrarPerda.js';
import { validarEntradaRegistrarPerda } from '../validators/perda.validator.js';

export async function registrarPerdaController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaRegistrarPerda(req.body ?? {});
    if (!resultado.sucesso) throw resultado.erro;
    const perda = await registrarPerda(resultado.dados, req.usuario!.id);
    res.status(201).json({ sucesso: true, mensagem: 'Perda registrada com sucesso', dados: mapearParaPerdaResponseDTO(perda) });
  } catch (error) {
    next(traduzirErroPerda(error));
  }
}