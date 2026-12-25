import { Router } from 'express';
import {
  createReview,
  deleteReview,
  getReview,
  getReviews,
  updateReview,
} from '../controllers/reviewController.js';
import { authenticate } from '../middleware/auth.js';

// /api/restaurants/:restaurantId/reviews. mergeParams lets us read restaurantId.
export const restaurantReviewRoutes = Router({ mergeParams: true });
restaurantReviewRoutes.route('/').get(getReviews).post(authenticate, createReview);

// /api/reviews
const router = Router();
router.get('/:id', getReview);
router.patch('/:id', authenticate, updateReview);
router.delete('/:id', authenticate, deleteReview);

export default router;
