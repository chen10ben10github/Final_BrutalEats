// services/couponService.js
import { request } from './api';

export const getCoupons = (page = 1) => request(`/api/coupons?page=${page}`);
