import MenuItem from '../models/MenuItem.js';
import Restaurant from '../models/Restaurant.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex, parseBoolean, parseObjectId, parsePagination, parseSort, pick, sendPage } from '../utils/query.js';

const parsePrice = (value, name) => {
  const price = typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  if (!Number.isFinite(price)) throw new AppError(`${name} must be a number`, 400);
  return price;
};

const findMenuItem = async (id) => {
  const menuItem = await MenuItem.findById(id);
  if (!menuItem) throw new AppError('Menu item not found', 404);
  return menuItem;
};

// 6. GET /api/menu-items
export const getMenuItems = async (req, res) => {
  const { restaurant, minPrice, maxPrice, isAvailable, sort, search } = req.query;
  const paging = parsePagination(req.query);
  const filter = {};

  if (restaurant !== undefined) filter.restaurant = parseObjectId(restaurant, 'restaurant');
  if (search !== undefined) {
    if (typeof search !== 'string') throw new AppError('Invalid search', 400);
    if (search.trim()) filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = parsePrice(minPrice, 'minPrice');
    if (maxPrice !== undefined) filter.price.$lte = parsePrice(maxPrice, 'maxPrice');
  }
  if (isAvailable !== undefined) filter.isAvailable = parseBoolean(isAvailable, 'isAvailable');

  const sortBy = parseSort(sort, ['price', '-price'], '-createdAt');
  await sendPage(res, MenuItem, filter, paging, sortBy);
};

// 7. GET /api/menu-items/:id
export const getMenuItem = async (req, res) => {
  const menuItem = await MenuItem.findById(req.params.id).populate('restaurant', 'name address');
  if (!menuItem) throw new AppError('Menu item not found', 404);
  res.json({ success: true, data: menuItem });
};

// 8. POST /api/menu-items
export const createMenuItem = async (req, res) => {
  const menuItem = new MenuItem(pick(req.body || {}, ['name', 'description', 'price', 'restaurant', 'isAvailable']));
  await menuItem.validate(); // 400 for invalid data first

  const restaurantExists = await Restaurant.exists({ _id: menuItem.restaurant });
  if (!restaurantExists) throw new AppError('Restaurant not found', 404);

  await menuItem.save();
  res.status(201).json({ success: true, data: menuItem });
};

// 9. PATCH /api/menu-items/:id. Only the sent fields change. The restaurant cannot change.
export const updateMenuItem = async (req, res) => {
  const menuItem = await findMenuItem(req.params.id);
  menuItem.set(pick(req.body || {}, ['name', 'description', 'price', 'isAvailable']));
  await menuItem.save();
  res.json({ success: true, data: menuItem });
};

// 10. DELETE /api/menu-items/:id
export const deleteMenuItem = async (req, res) => {
  const menuItem = await findMenuItem(req.params.id);
  await menuItem.deleteOne();
  res.json({ success: true, message: 'Menu item deleted' });
};
