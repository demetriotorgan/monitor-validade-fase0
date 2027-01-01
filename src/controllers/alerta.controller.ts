import type { NextFunction, Request, Response } from 'express';
import { ErroAlerta, traduzirErroAlerta } from '../erros/alerta.erros.js';
import { listarAlertasAbertos } from '../services/alerta/listarAlertasAbertos.js';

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