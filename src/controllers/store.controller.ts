import type { NextFunction, Request, Response } from 'express';
import {
  ErroCadastroStore,
  traduzirErroDuplicidadeStore,
} from '../erros/store.erros.js';
import { StoreModel } from '../models/Store.js';
import { ICriarStore } from '../types/store.types.js';


const TAMANHO_MAX_NOME_STORE = 255;
const TAMANHO_MAX_SLUG_STORE = 120;
const PADRAO_SLUG_STORE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function criarStore(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const corpo = (req.body ?? {}) as Record<string, unknown>;
    const { nome, slug, ativo } = corpo;

    // 1. Validação de tipo
    if (typeof nome !== 'string' || typeof slug !== 'string') {
      throw new ErroCadastroStore(
        'Nome e slug da loja devem ser strings válidas',
        400
      );
    }

    if (ativo !== undefined && typeof ativo !== 'boolean') {
      throw new ErroCadastroStore('Ativo deve ser um booleano válido', 400);
    }

    // 2. Normalização
    const nomeLimpo = nome.trim();
    const slugNormalizado = slug.trim().toLowerCase();

    // 3. Validação de vazio
    if (!nomeLimpo || !slugNormalizado) {
      throw new ErroCadastroStore('Nome e slug são obrigatórios', 400);
    }

    // 4. Validação de tamanho e formato
    if (nomeLimpo.length > TAMANHO_MAX_NOME_STORE) {
      throw new ErroCadastroStore(
        `O nome da loja deve ter no máximo ${TAMANHO_MAX_NOME_STORE} caracteres`,
        400
      );
    }

    if (slugNormalizado.length > TAMANHO_MAX_SLUG_STORE) {
      throw new ErroCadastroStore(
        `O slug da loja deve ter no máximo ${TAMANHO_MAX_SLUG_STORE} caracteres`,
        400
      );
    }

    if (!PADRAO_SLUG_STORE.test(slugNormalizado)) {
      throw new ErroCadastroStore(
        'O slug da loja deve usar apenas letras minúsculas, números e hífens',
        400
      );
    }

    // 5. Criação
    const dadosStore: ICriarStore = {
      nome: nomeLimpo,
      slug: slugNormalizado,
    };

    if (ativo !== undefined) {
      dadosStore.ativo = ativo;
    }

    const novaStore = await StoreModel.create(dadosStore);

    res.status(201).json({
      sucesso: true,
      mensagem: 'Loja criada com sucesso',
      dados: novaStore,
    });
  } catch (error) {
    next(traduzirErroDuplicidadeStore(error));
  }
}