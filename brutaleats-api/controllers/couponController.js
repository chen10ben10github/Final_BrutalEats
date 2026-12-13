import mongoose from 'mongoose';

export const getCoupons = async (_req, res) => {
  const coupons = await mongoose.connection
    .collection('coupons')
    .find()
    .toArray();

  res.json({ success: true, data: coupons });
};