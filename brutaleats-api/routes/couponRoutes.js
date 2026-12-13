import { Router } from 'express';
import { getCoupons } from '../controllers/couponController.js';

const router = Router();

router.get('/', getCoupons);

export default router;
