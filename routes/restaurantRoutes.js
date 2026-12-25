import { Router } from 'express';
import {
  createRestaurant,
  deleteRestaurant,
  getRestaurant,
  getRestaurants,
  replaceRestaurant,
} from '../controllers/restaurantController.js';
import { restaurantReviewRoutes } from './reviewRoutes.js';
import { allowRoles, authenticate } from '../middleware/auth.js';

const router = Router();

router.route('/').get(getRestaurants).post(authenticate, allowRoles('staff', 'admin'), createRestaurant);
router.route('/:id').get(getRestaurant)
  .put(authenticate, allowRoles('staff', 'admin'), replaceRestaurant)
  .delete(authenticate, allowRoles('admin'), deleteRestaurant);

// Nested route: /api/restaurants/:restaurantId/reviews
router.use('/:restaurantId/reviews', restaurantReviewRoutes);

export default router;
