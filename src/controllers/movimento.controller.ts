import type { NextFunction, Request, Response } from 'express';
import { traduzirErroMovimento } from '../erros/movimento.erros.js';
import { mapearParaMovimentoResponseDTO } from '../mappers/movimento.mapper.js';
import { registrarSaida } from '../services/movimento/registrarSaida.js';
import { validarEntradaAjustarEstoque, validarEntradaEstornarMovimento, validarEntradaRegistrarSaida } from '../validators/movimento.validator.js';
import { consultarDerivados } from '../services/movimento/consultarDerivados.js';
import { validarEntradaConsultarDerivados } from '../validators/movimento.validator.js';
import { estornarMovimento } from '../services/movimento/estornarMovimento.js';
import { ajustarEstoque } from '../services/movimento/ajustarEstoque.js';
import { listarMovimentos } from '../services/movimento/listarMovimentos.js';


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
};

export async function estornarMovimentoController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaEstornarMovimento(req.body ?? {});
    if (!resultado.sucesso) throw resultado.erro;
    const movimento = await estornarMovimento(resultado.dados, req.usuario!.id);
    res.status(201).json({ sucesso: true, mensagem: 'Movimento estornado com sucesso', dados: mapearParaMovimentoResponseDTO(movimento) });
  } catch (error) {
    next(traduzirErroMovimento(error));
  }
}

export async function ajustarEstoqueController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaAjustarEstoque(req.body ?? {});
    if (!resultado.sucesso) throw resultado.erro;
    const movimento = await ajustarEstoque(resultado.dados, req.usuario!.id);
    res.status(201).json({ sucesso: true, mensagem: 'Estoque ajustado com sucesso', dados: mapearParaMovimentoResponseDTO(movimento) });
  } catch (error) {
    next(traduzirErroMovimento(error));
  }
};



export async function listarMovimentosController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaConsultarDerivados(req.query);
    if (!resultado.sucesso) throw resultado.erro;
    const movimentos = await listarMovimentos(resultado.dados.storeId, resultado.dados.codigoUnico);
    res.status(200).json({ sucesso: true, dados: movimentos.map(mapearParaMovimentoResponseDTO) });
  } catch (error) {
    next(traduzirErroMovimento(error));
  }
}