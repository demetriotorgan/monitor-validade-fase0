import type { NextFunction, Request, Response } from 'express';
import { traduzirErroMovimento } from '../erros/movimento.erros.js';
import { mapearParaMovimentoResponseDTO } from '../mappers/movimento.mapper.js';
import { registrarSaida } from '../services/movimento/registrarSaida.js';
import { validarEntradaRegistrarSaida } from '../validators/movimento.validator.js';
import { consultarDerivados } from '../services/movimento/consultarDerivados.js';
import { validarEntradaConsultarDerivados } from '../validators/movimento.validator.js';


export async function registrarSaidaController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaRegistrarSaida(req.body ?? {});
    if (!resultado.sucesso) throw resultado.erro;
    const movimento = await registrarSaida(resultado.dados, req.usuario!.id);
    res.status(201).json({ sucesso: true, mensagem: 'Saída registrada com sucesso', dados: mapearParaMovimentoResponseDTO(movimento) });
  } catch (error) {
    next(traduzirErroMovimento(error));
  }
};


export async function consultarDerivadosController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaConsultarDerivados(req.query);
    if (!resultado.sucesso) throw resultado.erro;
    const derivados = await consultarDerivados(resultado.dados);
    res.status(200).json({ sucesso: true, dados: derivados });
  } catch (error) {
    next(traduzirErroMovimento(error));
  }
}