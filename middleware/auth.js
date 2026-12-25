import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const secret = () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return process.env.JWT_SECRET;
};

export const createToken = (user) =>
  jwt.sign({ sub: String(user._id) }, secret(), { expiresIn: '1h' });

export const authenticate = async (req, _res, next) => {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError('Sign in is required', 401);

  let claims;
  try {
    claims = jwt.verify(token, secret());
  } catch {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
    throw new AppError('Invalid or expired token', 401);
  }

  const user = await User.findById(claims.sub);
  if (!user) throw new AppError('User not found', 401);
  req.user = user;
  next();
};

export const allowRoles = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new AppError('You do not have permission to do this', 403);
  }
  next();
};
