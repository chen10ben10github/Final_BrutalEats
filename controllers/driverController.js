import Driver, { VEHICLES } from '../models/Driver.js';
import Order, { ACTIVE_STATUSES } from '../models/Order.js';
import { AppError } from '../utils/AppError.js';
import { parseBoolean, parseEnum, parsePagination, pick, sendPage } from '../utils/query.js';

const FIELDS = ['name', 'phone', 'vehicle', 'isAvailable'];

const findDriver = async (id) => {
  const driver = await Driver.findById(id);
  if (!driver) throw new AppError('Driver not found', 404);
  return driver;
};

const hasActiveOrder = (driverId) => Order.exists({ driver: driverId, status: { $in: ACTIVE_STATUSES } });

// 21. GET /api/drivers
export const getDrivers = async (req, res) => {
  const { vehicle, isAvailable } = req.query;
  const paging = parsePagination(req.query);
  const filter = {};

  if (vehicle !== undefined) filter.vehicle = parseEnum(vehicle, VEHICLES, 'Invalid vehicle');
  if (isAvailable !== undefined) filter.isAvailable = parseBoolean(isAvailable, 'isAvailable');

  await sendPage(res, Driver, filter, paging, '-createdAt -_id');
};

// 22. POST /api/drivers. A used phone number gives 400 from the error handler.
export const createDriver = async (req, res) => {
  const driver = await Driver.create(pick(req.body || {}, FIELDS));
  res.status(201).json({ success: true, data: driver });
};

// 23. PATCH /api/drivers/:id
export const updateDriver = async (req, res) => {
  const driver = await findDriver(req.params.id);
  driver.set(pick(req.body || {}, FIELDS));

  if (driver.isModified('isAvailable') && driver.isAvailable && (await hasActiveOrder(driver._id))) {
    throw new AppError('This driver still has an active order', 400);
  }

  await driver.save();
  res.json({ success: true, data: driver });
};

// 24. DELETE /api/drivers/:id
export const deleteDriver = async (req, res) => {
  const driver = await findDriver(req.params.id);
  if (await hasActiveOrder(driver._id)) throw new AppError('This driver still has an active order', 400);

  await driver.deleteOne();
  res.json({ success: true, message: 'Driver deleted' });
};
