import { Router } from 'express';
import { OrderController } from '../controllers/OrderController';

const router = Router();

router.post('/', OrderController.create);
router.get('/', OrderController.list);
router.get('/:orderId', OrderController.get);

export default router;
