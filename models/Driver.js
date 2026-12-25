import mongoose from 'mongoose';

export const VEHICLES = ['motorbike', 'tuktuk', 'car'];

const driverSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    phone: { type: String, required: [true, 'Phone is required'], unique: true, trim: true },
    vehicle: {
      type: String,
      required: [true, 'Vehicle is required'],
      enum: { values: VEHICLES, message: 'Invalid vehicle' },
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model('Driver', driverSchema);
