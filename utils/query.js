import mongoose from 'mongoose';
import { AppError } from './AppError.js';

const WHOLE_NUMBER = /^\d+$/;

// Reads ?page and ?limit. Defaults: page 1, limit 10. Limit is from 1 to 100.
export const parsePagination = (query) => {
  const { page = '1', limit = '10' } = query;

  if (typeof page !== 'string' || !WHOLE_NUMBER.test(page) || Number(page) < 1) {
    throw new AppError('Page must be a whole number, 1 or more', 400);
  }
  if (typeof limit !== 'string' || !WHOLE_NUMBER.test(limit) || Number(limit) < 1 || Number(limit) > 100) {
    throw new AppError('Limit must be between 1 and 100', 400);
  }

  const pageNumber = Number(page);
  const limitNumber = Number(limit);
  return { page: pageNumber, limit: limitNumber, skip: (pageNumber - 1) * limitNumber };
};

export const buildPagination = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

// Runs the list query and the count together, then sends the list response.
export const sendPage = async (res, Model, filter, { page, limit, skip }, sort, populate = []) => {
  let query = Model.find(filter).sort(sort).skip(skip).limit(limit);
  for (const p of populate) query = query.populate(p);

  const [data, total] = await Promise.all([query, Model.countDocuments(filter)]);
  res.json({ success: true, data, pagination: buildPagination(page, limit, total) });
};

// ?isAvailable=true or false. Anything else is 400.
export const parseBoolean = (value, name) => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new AppError(`${name} must be true or false`, 400);
};

// Checks a value from the list of allowed values. Anything else is 400.
export const parseEnum = (value, allowed, message) => {
  if (typeof value !== 'string' || !allowed.includes(value)) throw new AppError(message, 400);
  return value;
};

// Sort value from the list, plus _id so pages stay in the same order.
export const parseSort = (value, allowed, fallback) => {
  if (value === undefined) return `${fallback} -_id`;
  return `${parseEnum(value, allowed, 'Invalid sort')} -_id`;
};

export const parseObjectId = (value, name) => {
  if (typeof value !== 'string' || !mongoose.isValidObjectId(value)) {
    throw new AppError(`Invalid ${name} id`, 400);
  }
  return value;
};

// Copies only the allowed fields that the client sent.
export const pick = (body, fields) => {
  const result = {};
  for (const field of fields) {
    if (body[field] !== undefined) result[field] = body[field];
  }
  return result;
};

export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
