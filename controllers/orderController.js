import Order, { ACTIVE_STATUSES, NEXT_STATUSES, ORDER_STATUSES } from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Driver from '../models/Driver.js';
import { AppError } from '../utils/AppError.js';
import { parseEnum, parseObjectId, parsePagination, sendPage } from '../utils/query.js';

const POPULATE = [
  { path: 'restaurant', select: 'name phone' },
  { path: 'driver', select: 'name phone' },
];

const findOrder = async (id) => {
  const order = await Order.findById(id);
  if (!order) throw new AppError('Order not found', 404);
  return order;
};

const freeDriver = (driverId) => Driver.updateOne({ _id: driverId }, { isAvailable: true });

// 11. POST /api/orders. The server copies name and price and calculates the total.
export const createOrder = async (req, res) => {
  const { customerName, customerPhone, restaurant, items } = req.body || {};

  if (restaurant === undefined) throw new AppError('Restaurant is required', 400);
  parseObjectId(restaurant, 'restaurant');
  if (!Array.isArray(items) || items.length === 0) throw new AppError('Order needs at least one item', 400);

  for (const item of items) {
    if (!item || typeof item !== 'object') throw new AppError('Invalid item', 400);
    parseObjectId(item.menuItem, 'menu item');
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new AppError('Quantity must be a whole number', 400);
    }
  }

  const foundRestaurant = await Restaurant.findById(restaurant);
  if (!foundRestaurant) throw new AppError('Restaurant not found', 404);
  if (!foundRestaurant.isOpen) throw new AppError('Restaurant is closed', 400);

  const ids = items.map((item) => item.menuItem);
  const menuItems = await MenuItem.find({ _id: { $in: ids } });
  const byId = new Map(menuItems.map((menuItem) => [String(menuItem._id), menuItem]));

  const orderItems = items.map((item) => {
    const menuItem = byId.get(item.menuItem);
    if (!menuItem) throw new AppError('Menu item not found', 404);
    if (!menuItem.restaurant.equals(foundRestaurant._id)) {
      throw new AppError(`${menuItem.name} is not from this restaurant`, 400);
    }
    if (!menuItem.isAvailable) throw new AppError(`${menuItem.name} is not available`, 400);
    return { menuItem: menuItem._id, name: menuItem.name, price: menuItem.price, quantity: item.quantity };
  });

  const sum = orderItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const order = await Order.create({
    customerName,
    customerPhone,
    user: req.user._id,
    restaurant: foundRestaurant._id,
    items: orderItems,
    total: Math.round(sum * 100) / 100,
    status: 'pending',
  });

  res.status(201).json({ success: true, data: order });
};

// 12. GET /api/orders. Newest first.
export const getOrders = async (req, res) => {
  const { status, customerPhone, restaurant } = req.query;
  const paging = parsePagination(req.query);
  const filter = {};

  if (status !== undefined) filter.status = parseEnum(status, ORDER_STATUSES, 'Invalid status');
  if (customerPhone !== undefined) {
    if (typeof customerPhone !== 'string') throw new AppError('Invalid customerPhone', 400);
    filter.customerPhone = customerPhone.trim();
  }
  if (restaurant !== undefined) filter.restaurant = parseObjectId(restaurant, 'restaurant');
  if (req.user.role === 'customer') filter.user = req.user._id;

  await sendPage(res, Order, filter, paging, '-createdAt -_id', POPULATE);
};

// 13. GET /api/orders/:id
export const getOrder = async (req, res) => {
  const order = await Order.findById(req.params.id).populate(POPULATE);
  if (!order) throw new AppError('Order not found', 404);
  if (req.user.role === 'customer' && !order.user?.equals(req.user._id)) {
    throw new AppError('Order not found', 404);
  }
  res.json({ success: true, data: order });
};

// 14. PATCH /api/orders/:id/status. Follows the order lifecycle.
export const updateOrderStatus = async (req, res) => {
  const { status } = req.body || {};
  const order = await findOrder(req.params.id);
  if (req.user.role === 'customer') {
    if (!order.user?.equals(req.user._id)) throw new AppError('Order not found', 404);
    if (status !== 'cancelled') throw new AppError('You can only cancel your order', 403);
  }
  parseEnum(status, ORDER_STATUSES, 'Invalid status');

  if (!NEXT_STATUSES[order.status].includes(status)) {
    throw new AppError(`Cannot change status from ${order.status} to ${status}`, 400);
  }

  // Change it only if nobody changed the status in the meantime
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    { status },
    { new: true, runValidators: true },
  );
  if (!updated) throw new AppError('The order status changed. Load the order again', 400);

  if ((status === 'delivered' || status === 'cancelled') && updated.driver) {
    await freeDriver(updated.driver);
  }

  res.json({ success: true, data: updated });
};
// 15. DELETE /api/orders/:id. Only pending or cancelled orders. 204 with no body.
export const deleteOrder = async (req, res) => {
  const order = await findOrder(req.params.id);
  if (req.user.role === 'customer' && !order.user?.equals(req.user._id)) {
    throw new AppError('Order not found', 404);
  }
  if (order.status !== 'pending' && order.status !== 'cancelled') {
    throw new AppError('Only pending or cancelled orders can be deleted', 400);
  }

  const deleted = await Order.findOneAndDelete({ _id: order._id, status: order.status });
  if (!deleted) throw new AppError('The order status changed. Load the order again', 400);

  // A cancelled order already freed its driver. The driver may have a new order now.
  if (deleted.status === 'pending' && deleted.driver) await freeDriver(deleted.driver);

  res.status(204).end();
};

// 25. PATCH /api/orders/:id/driver. One driver for each order. It cannot change later.
export const assignDriver = async (req, res) => {
  const { driver: driverId } = req.body || {};
  const order = await findOrder(req.params.id);

  if (driverId === undefined) throw new AppError('Driver is required', 400);
  parseObjectId(driverId, 'driver');
  if (!ACTIVE_STATUSES.includes(order.status)) {
    throw new AppError('Only pending or preparing orders can get a driver', 400);
  }
  if (order.driver) throw new AppError('This order already has a driver', 400);

  const driver = await Driver.findById(driverId);
  if (!driver) throw new AppError('Driver not found', 404);

  // Take the driver only if still free, so two orders cannot get the same driver
  const takenDriver = await Driver.findOneAndUpdate({ _id: driver._id, isAvailable: true }, { isAvailable: false });
  if (!takenDriver) throw new AppError('Driver is not available', 400);

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, driver: null, status: { $in: ACTIVE_STATUSES } },
    { driver: driver._id },
    { new: true },
  ).populate('driver', 'name phone');

  if (!updated) {
    await freeDriver(driver._id); // give the driver back
    throw new AppError('This order already has a driver', 400);
  }

  res.json({ success: true, data: updated });
};
