import Restaurant, { CATEGORIES } from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Order, { ACTIVE_STATUSES } from '../models/Order.js';
import Review from '../models/Review.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex, parseEnum, parsePagination, parseSort, pick, sendPage } from '../utils/query.js';

const FIELDS = ['name', 'category', 'address', 'phone', 'isOpen'];

const findRestaurant = async (id) => {
  const restaurant = await Restaurant.findById(id);
  if (!restaurant) throw new AppError('Restaurant not found', 404);
  return restaurant;
};

// 1. GET /api/restaurants
export const getRestaurants = async (req, res) => {
  const { category, search, sort } = req.query;
  const paging = parsePagination(req.query);
  const filter = {};

  if (category !== undefined) filter.category = parseEnum(category, CATEGORIES, 'Invalid category');
  if (search !== undefined) {
    if (typeof search !== 'string') throw new AppError('Invalid search', 400);
    if (search.trim()) filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  const sortBy = parseSort(sort, ['rating', '-rating', 'name'], '-createdAt');
  await sendPage(res, Restaurant, filter, paging, sortBy);
};

// 2. GET /api/restaurants/:id
export const getRestaurant = async (req, res) => {
  const restaurant = await findRestaurant(req.params.id);
  res.json({ success: true, data: restaurant });
};

// 3. POST /api/restaurants. The rating is set by the server.
export const createRestaurant = async (req, res) => {
  const restaurant = await Restaurant.create(pick(req.body || {}, FIELDS));
  res.status(201).json({ success: true, data: restaurant });
};

// 4. PUT /api/restaurants/:id. Replaces the restaurant, but keeps the rating.
export const replaceRestaurant = async (req, res) => {
  const body = req.body || {};
  if (body.name === undefined || body.category === undefined || body.address === undefined) {
    throw new AppError('name, category and address are required', 400);
  }

  const restaurant = await findRestaurant(req.params.id);
  // A field that is not in the body goes back to its default (PUT replaces everything)
  restaurant.set({ phone: undefined, isOpen: true, ...pick(body, FIELDS) });
  await restaurant.save();

  res.json({ success: true, data: restaurant });
};

// 5. DELETE /api/restaurants/:id. Also deletes its reviews.
export const deleteRestaurant = async (req, res) => {
  const restaurant = await findRestaurant(req.params.id);

  const hasActiveOrder = await Order.exists({ restaurant: restaurant._id, status: { $in: ACTIVE_STATUSES } });
  if (hasActiveOrder) throw new AppError('This restaurant still has an active order', 400);

  const hasMenuItems = await MenuItem.exists({ restaurant: restaurant._id });
  if (hasMenuItems) throw new AppError('Delete the menu items of this restaurant first', 400);

  await Review.deleteMany({ restaurant: restaurant._id });
  await restaurant.deleteOne();

  res.json({ success: true, message: 'Restaurant deleted' });
};
