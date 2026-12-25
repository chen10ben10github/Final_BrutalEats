import mongoose from 'mongoose';

export const ORDER_STATUSES = ['pending', 'preparing', 'delivered', 'cancelled'];
export const ACTIVE_STATUSES = ['pending', 'preparing'];

// The allowed status changes (the order lifecycle). delivered and cancelled are final.
export const NEXT_STATUSES = {
  pending: ['preparing', 'cancelled'],
  preparing: ['delivered'],
  delivered: [],
  cancelled: [],
};

// Saved inside the order. Name and price are copied from the menu item.
const orderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: [true, 'Menu item is required'],
    },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be a whole number'],
      validate: { validator: Number.isInteger, message: 'Quantity must be a whole number' },
    },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: [true, 'Customer name is required'], trim: true },
    customerPhone: { type: String, required: [true, 'Customer phone is required'], trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant is required'],
    },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    items: {
      type: [orderItemSchema],
      validate: { validator: (items) => items.length > 0, message: 'Order needs at least one item' },
    },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: { values: ORDER_STATUSES, message: 'Invalid status' },
      default: 'pending',
    },
  },
  { timestamps: true },
);

export default mongoose.model('Order', orderSchema);
