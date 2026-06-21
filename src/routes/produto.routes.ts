import { Router } from 'express';
import * as produtoController from '../controllers/produto.controller';
import { autenticar } from '../middlewares/auth';

const router = Router();

router.use(autenticar);

router.get('/', produtoController.listar);
router.get('/:id', produtoController.buscarPorId);
router.post('/', produtoController.criar);
router.put('/:id', produtoController.atualizar);
router.delete('/:id', produtoController.deletar);

router.post('/:id/movimentacao', produtoController.registrarMovimentacao);
router.get('/:id/movimentacoes', produtoController.listarMovimentacoes);

export default router;
