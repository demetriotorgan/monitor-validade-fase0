import type { NextFunction, Request, Response } from 'express';
import { traduzirErroAuth } from '../erros/auth.erros.js';
import { login } from '../services/auth/login.js';
import { buscarUsuarioAtual, criarUsuario, inativarUsuario, listarUsuarios } from '../services/auth/usuarios.js';
import { validarEntradaCriarUsuario, validarEntradaLogin } from '../validators/auth.validator.js';

export async function loginController(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const dados = validarEntradaLogin(req.body ?? {});
        const resultado = await login(dados);

        res.status(200).json({
            sucesso: true,
            mensagem: 'Login realizado com sucesso',
            dados: resultado,
        });
    } catch (error) {
        next(traduzirErroAuth(error));
    }
};

export async function meController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const usuario = await buscarUsuarioAtual(req.usuario!.id);

        res.status(200).json({
            sucesso: true,
            dados: usuario,
        });
    } catch (error) {
        next(traduzirErroAuth(error));
    }
};

export async function criarUsuarioController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const dados = validarEntradaCriarUsuario(req.body ?? {});
        const usuario = await criarUsuario(dados);

        res.status(201).json({
            sucesso: true,
            mensagem: 'Usuário criado com sucesso',
            dados: usuario,
        });
    } catch (error) {
        next(traduzirErroAuth(error));
    }
};

export async function listarUsuariosController(
    _req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const usuarios = await listarUsuarios();

        res.status(200).json({
            sucesso: true,
            dados: usuarios,
        });
    } catch (error) {
        next(traduzirErroAuth(error));
    }
};

export async function inativarUsuarioController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const usuario = await inativarUsuario(id);

        res.status(200).json({
            sucesso: true,
            mensagem: 'Usuário inativado com sucesso',
            dados: usuario,
        });
    } catch (error) {
        next(traduzirErroAuth(error));
    }
};