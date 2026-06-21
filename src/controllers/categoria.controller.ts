import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma/client';
import { AppError } from '../middlewares/errorHandler';

export async function listar(req: Request, res: Response, next: NextFunction) {
  try {
    const categorias = await prisma.categoria.findMany({
      orderBy: { nome: 'asc' },
    });
    res.status(200).json(categorias);
  } catch (err) {
    next(err);
  }
}

export async function buscarPorId(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const categoria = await prisma.categoria.findUnique({
      where: { id },
      include: { produtos: true },
    });

    if (!categoria) {
      throw new AppError('Categoria não encontrada', 404);
    }

    res.status(200).json(categoria);
  } catch (err) {
    next(err);
  }
}
