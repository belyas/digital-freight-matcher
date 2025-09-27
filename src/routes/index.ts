import { Router } from 'express';
import ordersRoutes from './orders';
import routesRoutes from './routes';
import adminRoutes from './admin';

const router = Router();

router.use('/orders', ordersRoutes);
router.use('/routes', routesRoutes);
router.use('/admin', adminRoutes);

export default router;
