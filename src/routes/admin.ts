import multer from 'multer';
import { Router } from 'express';
import { AdminController } from '../controllers/AdminController';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.get('/clients', AdminController.listClients);
router.post('/clients', AdminController.createClient);
router.post('/pricing/versions', upload.single('file'), AdminController.uploadPricingVersion);
router.get('/pricing/versions', AdminController.listPricingVersions);
router.get('/pooled-orders', AdminController.listPooled);
router.post('/pooled-orders/aggregate', AdminController.aggregatePooled);

export default router;
