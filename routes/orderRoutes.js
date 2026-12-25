import { Router } from 'express';
import {
  assignDriver,
  createOrder,
  deleteOrder,
  getOrder,
  getOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { allowRoles, authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.route('/').get(getOrders).post(createOrder);
router.get('/:id', getOrder);
router.delete('/:id', allowRoles('staff', 'admin'), deleteOrder);
router.patch('/:id/status', updateOrderStatus);
router.patch('/:id/driver', allowRoles('staff', 'admin'), assignDriver);

export default router;
