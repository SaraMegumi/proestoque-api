import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../prisma/client';
import { config } from '../config';
import { AppError } from '../middlewares/errorHandler';

const SALT_ROUNDS = 12;

function gerarToken(usuarioId: string, nome: string) {
  return jwt.sign({ sub: usuarioId, nome }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  } as jwt.SignOptions);
}

export async function registrar(req: Request, res: Response, next: NextFunction) {
  try {
    const { nome, email, senha } = req.body;

    const usuarioExistente = await prisma.usuario.findUnique({ where: { email } });
    if (usuarioExistente) {
      throw new AppError('E-mail já cadastrado', 409);
    }

    const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);

    const usuario = await prisma.usuario.create({
      data: { nome, email, senha: senhaHash },
    });

    const token = gerarToken(usuario.id, usuario.nome);

    res.status(201).json({
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
      token,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, senha } = req.body;

    const usuario = await prisma.usuario.findUnique({ where: { email } });

    if (!usuario) {
      throw new AppError('E-mail ou senha inválidos', 401);
    }

    const senhaConfere = await bcrypt.compare(senha, usuario.senha);
    if (!senhaConfere) {
      throw new AppError('E-mail ou senha inválidos', 401);
    }

    const token = gerarToken(usuario.id, usuario.nome);

    res.status(200).json({
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
      token,
    });
  } catch (err) {
    next(err);
  }
}

export async function perfil(req: Request, res: Response, next: NextFunction) {
  try {
    const usuarioId = req.usuario?.sub;

    const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId } });
    if (!usuario) {
      throw new AppError('Usuário não encontrado', 404);
    }

    res.status(200).json({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      criadoEm: usuario.criadoEm,
    });
  } catch (err) {
    next(err);
  }
}