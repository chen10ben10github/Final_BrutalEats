import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getCurrentUser, signIn, signUp } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
export const signInLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many sign-in attempts. Try again in 15 minutes' },
});

router.post('/sign-up', signUp);
router.post('/sign-in', signInLimiter, signIn);
router.post('/signup', signUp);
router.post('/signin', signInLimiter, signIn);
router.get('/me', authenticate, getCurrentUser);

export default router;
