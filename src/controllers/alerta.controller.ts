import type { NextFunction, Request, Response } from 'express';
import { ErroAlerta, traduzirErroAlerta } from '../erros/alerta.erros.js';
import { listarAlertasAbertos } from '../services/alerta/listarAlertasAbertos.js';
import { acaoAlertaParaDTO, alertaParaDTO } from '../mappers/alerta.mapper.js';
import { encerrarAlerta, registrarAcaoAlerta } from '../services/alerta/cicloVidaAlerta.js';
import { validarEntradaEncerrarAlerta, validarEntradaRegistrarAcaoAlerta } from '../validators/alerta.validator.js';
import { consultarAlerta } from '../services/alerta/consultarAlerta.js';
import { montarContextoAlerta } from '../services/alerta/contextoAlerta.js';
import { listarAlertasEncerrados } from '../services/alerta/listarAlertasEncerrados.js';

export async function listarAlertasAbertosController(req: Request, res: Response,next: NextFunction): Promise<void> {
  try {
    const storeId = typeof req.query.storeId === 'string' ? req.query.storeId : '';
    if (!storeId) throw new ErroAlerta('Loja é obrigatória', 400, 'ALERTA_CAMPOS_OBRIGATORIOS');
    const alertas = await listarAlertasAbertos(storeId);
    res.status(200).json({
      sucesso: true,
      mensagem: 'Alertas abertos listados com sucesso',
      dados: alertas,
    });
  } catch (error) {
    next(traduzirErroAlerta(error));
  }
}

export async function registrarAcaoAlertaController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaRegistrarAcaoAlerta(req.body ?? {});
    if (!resultado.sucesso) throw resultado.erro;
    const acao = await registrarAcaoAlerta(resultado.dados, req.usuario!.id);
    res.status(201).json({
      sucesso: true,
      mensagem: 'Ação do alerta registrada com sucesso',
      dados: acaoAlertaParaDTO(acao),
    });
  } catch (error) {
    next(traduzirErroAlerta(error));
  }
}

export async function encerrarAlertaController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resultado = validarEntradaEncerrarAlerta(req.body ?? {});
    if (!resultado.sucesso) throw resultado.erro;
    const alerta = await encerrarAlerta(resultado.dados, req.usuario!.id);
    const contexto = await montarContextoAlerta(resultado.dados.storeId, alerta);
    res.status(200).json({
      sucesso: true,
      mensagem: 'Alerta encerrado com sucesso',
      dados: alertaParaDTO(alerta, contexto),
    });
  } catch (error) {
    next(traduzirErroAlerta(error));
  }
}

export async function consultarAlertaController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const storeId = typeof req.query.storeId === 'string' ? req.query.storeId : '';
    const alertaId = typeof req.query.alertaId === 'string' ? req.query.alertaId : '';
    if (!storeId || !alertaId) {
      throw new ErroAlerta('Loja e alerta são obrigatórios', 400, 'ALERTA_CAMPOS_OBRIGATORIOS');
    }
    const detalhe = await consultarAlerta(storeId, alertaId);
    res.status(200).json({
      sucesso: true,
      mensagem: 'Alerta consultado com sucesso',
      dados: detalhe,
    });
  } catch (error) {
    next(traduzirErroAlerta(error));
  }
}

export async function listarAlertasEncerradosController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const storeId = typeof req.query.storeId === 'string' ? req.query.storeId : '';
    if (!storeId) {
      throw new ErroAlerta('Loja é obrigatória', 400, 'ALERTA_CAMPOS_OBRIGATORIOS');
    }
    const limiteBruto = Number(req.query.limite);
    const limite = Number.isFinite(limiteBruto) && limiteBruto > 0 ? Math.min(limiteBruto, 50) : 5;
    const encerrados = await listarAlertasEncerrados(storeId, limite);
    res.status(200).json({
      sucesso: true,
      mensagem: 'Alertas encerrados listados com sucesso',
      dados: encerrados,
    });
  } catch (error) {
    next(traduzirErroAlerta(error));
  }
}