import User, { USER_ROLES } from '../models/User.js';
import { createToken } from '../middleware/auth.js';
import { AppError } from '../utils/AppError.js';
import { parseObjectId, parseEnum } from '../utils/query.js';

export const signUp = async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (typeof password !== 'string' || password.length < 8) {
    throw new AppError('Password must be at least 8 characters', 400);
  }
  if (typeof email !== 'string' || typeof name !== 'string') {
    throw new AppError('Name and email are required', 400);
  }

  const user = new User({ name, email, phone });
  await user.setPassword(password);
  const token = createToken(user);
  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      throw new AppError('Email already exists', 409);
    }
    throw error;
  }

  res.status(201).json({ success: true, data: { user, token } });
};

export const signIn = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('Email and password are required', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user || !(await user.checkPassword(password))) {
    throw new AppError('Email or password is incorrect', 401);
  }

  res.json({ success: true, data: { user, token: createToken(user) } });
};

export const getCurrentUser = async (req, res) => {
  res.json({ success: true, data: req.user });
};

export const listUsers = async (_req, res) => {
  const users = await User.find().sort('name');
  res.json({ success: true, data: users });
};

export const updateUserRole = async (req, res) => {
  const userId = parseObjectId(req.params.id, 'user');
  const role = parseEnum(req.body?.role, USER_ROLES, 'Invalid role');
  const user = await User.findByIdAndUpdate(userId, { role }, { new: true, runValidators: true });
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: user });
};
