import { Router } from 'express';
import { RouteController } from '../controllers/RouteController';

const router = Router();

router.get('/daily-plan', RouteController.dailyPlan);
router.get('/', RouteController.list);
router.get('/:routeId', RouteController.get);

export default router;
