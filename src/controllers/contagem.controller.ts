import type { NextFunction, Request, Response } from 'express';
import { ErroContagem, traduzirErroContagem } from '../erros/contagem.erros.js';
import { contagemParaDTO } from '../mappers/contagem.mapper.js';
import { registrarContagem } from '../services/contagem/registrarContagem.js';
import { validarEntradaRegistrarContagem } from '../validators/contagem.validator.js';
import { listarContagensSugeridas } from '../services/contagem/listarContagensSugeridas.js';

export async function registrarContagemController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaRegistrarContagem(req.body ?? {});
    if (!resultado.sucesso) throw resultado.erro;
    const contagem = await registrarContagem(resultado.dados, req.usuario!.id);
    res.status(201).json({ sucesso: true, mensagem: 'Contagem registrada com sucesso', dados: contagemParaDTO(contagem) });
  } catch (error) {
    next(traduzirErroContagem(error));
  }
};


export async function listarContagensSugeridasController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const storeId = typeof req.query.storeId === 'string' ? req.query.storeId : '';
    if (!storeId) throw new ErroContagem('Loja é obrigatória', 400, 'CONTAGEM_CAMPOS_OBRIGATORIOS');
    const sugeridas = await listarContagensSugeridas(storeId);
    res.status(200).json({ sucesso: true, mensagem: 'Contagens sugeridas listadas com sucesso', dados: sugeridas });
  } catch (error) {
    next(traduzirErroContagem(error));
  }
}