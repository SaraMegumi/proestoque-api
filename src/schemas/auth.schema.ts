import { z } from 'zod';

export const registroSchema = z.object({
  nome: z
    .string()
    .min(3, 'O nome deve ter ao menos 3 caracteres')
    .max(80, 'Nome muito longo'),
  email: z
    .string()
    .email('E-mail inválido'),
  senha: z
    .string()
    .min(6, 'A senha deve ter ao menos 6 caracteres'),
});

export const loginSchema = z.object({
  email: z
    .string()
    .email('E-mail inválido'),
  senha: z
    .string()
    .min(1, 'Informe a senha'),
});

export type RegistroInput = z.infer<typeof registroSchema>;
export type LoginInput = z.infer<typeof loginSchema>;