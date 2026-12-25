import { Router } from 'express';
import { listUsers, updateUserRole } from '../controllers/authController.js';
import { allowRoles, authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, allowRoles('admin'));
router.get('/', listUsers);
router.patch('/:id/role', updateUserRole);

export default router;
