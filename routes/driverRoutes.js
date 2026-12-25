import { Router } from 'express';
import { createDriver, deleteDriver, getDrivers, updateDriver } from '../controllers/driverController.js';
import { allowRoles, authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, allowRoles('staff', 'admin'));
router.route('/').get(getDrivers).post(createDriver);
router.route('/:id').patch(updateDriver).delete(deleteDriver);

export default router;
