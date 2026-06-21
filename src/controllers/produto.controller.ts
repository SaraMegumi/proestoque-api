import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma/client';
import { AppError } from '../middlewares/errorHandler';

const UNIDADES_VALIDAS = ['un', 'kg', 'cx', 'L', 'm'];

export async function listar(req: Request, res: Response, next: NextFunction) {
  try {
    const produtos = await prisma.produto.findMany({
      include: { categoria: true },
      orderBy: { nome: 'asc' },
    });
    res.status(200).json(produtos);
  } catch (err) {
    next(err);
  }
}

export async function buscarPorId(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const produto = await prisma.produto.findUnique({
      where: { id },
      include: { categoria: true },
    });

    if (!produto) {
      throw new AppError('Produto não encontrado', 404);
    }

    res.status(200).json(produto);
  } catch (err) {
    next(err);
  }
}

export async function criar(req: Request, res: Response, next: NextFunction) {
  try {
    const { nome, categoriaId, quantidade, quantidadeMinima, preco, unidade, descricao } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim().length < 3) {
      throw new AppError('O campo "nome" é obrigatório e deve ter ao menos 3 caracteres', 400);
    }
    if (!categoriaId || typeof categoriaId !== 'string') {
      throw new AppError('O campo "categoriaId" é obrigatório', 400);
    }
    if (quantidade === undefined || !Number.isInteger(quantidade) || quantidade < 0) {
      throw new AppError('O campo "quantidade" é obrigatório e deve ser um inteiro >= 0', 400);
    }
    if (quantidadeMinima === undefined || !Number.isInteger(quantidadeMinima) || quantidadeMinima < 0) {
      throw new AppError('O campo "quantidadeMinima" é obrigatório e deve ser um inteiro >= 0', 400);
    }
    if (preco === undefined || typeof preco !== 'number' || preco <= 0) {
      throw new AppError('O campo "preco" é obrigatório e deve ser maior que zero', 400);
    }
    if (!unidade || !UNIDADES_VALIDAS.includes(unidade)) {
      throw new AppError(`O campo "unidade" deve ser um dos seguintes: ${UNIDADES_VALIDAS.join(', ')}`, 400);
    }

    const categoria = await prisma.categoria.findUnique({ where: { id: categoriaId } });
    if (!categoria) {
      throw new AppError('Categoria informada não existe', 400);
    }

    const produto = await prisma.produto.create({
      data: { nome, categoriaId, quantidade, quantidadeMinima, preco, unidade, descricao },
      include: { categoria: true },
    });

    res.status(201).json(produto);
  } catch (err) {
    next(err);
  }
}

export async function atualizar(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { nome, categoriaId, quantidade, quantidadeMinima, preco, unidade, descricao } = req.body;

    const produtoExistente = await prisma.produto.findUnique({ where: { id } });
    if (!produtoExistente) {
      throw new AppError('Produto não encontrado', 404);
    }

    if (categoriaId) {
      const categoria = await prisma.categoria.findUnique({ where: { id: categoriaId } });
      if (!categoria) {
        throw new AppError('Categoria informada não existe', 400);
      }
    }

    const produto = await prisma.produto.update({
      where: { id },
      data: { nome, categoriaId, quantidade, quantidadeMinima, preco, unidade, descricao },
      include: { categoria: true },
    });

    res.status(200).json(produto);
  } catch (err) {
    next(err);
  }
}

export async function deletar(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const produtoExistente = await prisma.produto.findUnique({ where: { id } });
    if (!produtoExistente) {
      throw new AppError('Produto não encontrado', 404);
    }

    await prisma.produto.delete({ where: { id } });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}


export async function registrarMovimentacao(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { tipo, quantidade, observacao } = req.body;

    if (tipo !== 'entrada' && tipo !== 'saida') {
      throw new AppError('O campo "tipo" deve ser "entrada" ou "saida"', 400);
    }
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new AppError('O campo "quantidade" deve ser um inteiro maior que zero', 400);
    }

    const produto = await prisma.produto.findUnique({ where: { id } });
    if (!produto) {
      throw new AppError('Produto não encontrado', 404);
    }

    const novaQuantidade = tipo === 'entrada'
      ? produto.quantidade + quantidade
      : produto.quantidade - quantidade;

    if (novaQuantidade < 0) {
      throw new AppError('Quantidade insuficiente em estoque para esta saída', 400);
    }

    const [movimentacao, produtoAtualizado] = await prisma.$transaction([
      prisma.movimentacao.create({
        data: { produtoId: id, tipo, quantidade, observacao },
      }),
      prisma.produto.update({
        where: { id },
        data: { quantidade: novaQuantidade },
      }),
    ]);

    res.status(201).json({ movimentacao, produto: produtoAtualizado });
  } catch (err) {
    next(err);
  }
}

export async function listarMovimentacoes(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const produto = await prisma.produto.findUnique({ where: { id } });
    if (!produto) {
      throw new AppError('Produto não encontrado', 404);
    }

    const movimentacoes = await prisma.movimentacao.findMany({
      where: { produtoId: id },
      orderBy: { criadoEm: 'desc' },
    });

    res.status(200).json(movimentacoes);
  } catch (err) {
    next(err);
  }
}
