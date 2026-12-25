import { Router } from 'express';
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItem,
  getMenuItems,
  updateMenuItem,
} from '../controllers/menuItemController.js';
import { allowRoles, authenticate } from '../middleware/auth.js';

const router = Router();

router.route('/').get(getMenuItems).post(authenticate, allowRoles('staff', 'admin'), createMenuItem);
router.route('/:id').get(getMenuItem)
  .patch(authenticate, allowRoles('staff', 'admin'), updateMenuItem)
  .delete(authenticate, allowRoles('staff', 'admin'), deleteMenuItem);

export default router;
