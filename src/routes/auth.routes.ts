import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { validate } from '../middlewares/validate';
import { registroSchema, loginSchema } from '../schemas/auth.schema';
import { autenticar } from '../middlewares/auth';

const router = Router();

router.post('/registro', validate(registroSchema), authController.registrar);
router.post('/login', validate(loginSchema), authController.login);
router.get('/me', autenticar, authController.perfil);

export default router;