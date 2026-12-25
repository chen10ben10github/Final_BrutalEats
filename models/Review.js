import mongoose from 'mongoose';
import Restaurant from './Restaurant.js';

const reviewSchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant is required'],
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    customerName: { type: String, required: [true, 'Customer name is required'], trim: true },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be from 1 to 5'],
      max: [5, 'Rating must be from 1 to 5'],
      validate: { validator: Number.isInteger, message: 'Rating must be a whole number' },
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Comment must be at most 500 characters'],
    },
  },
  { timestamps: true },
);

// The rating of a restaurant is the average of its reviews, rounded to 1 decimal place.
// A restaurant with no reviews has 0.
reviewSchema.statics.updateRestaurantRating = async function (restaurantId) {
  const [result] = await this.aggregate([
    { $match: { restaurant: new mongoose.Types.ObjectId(String(restaurantId)) } },
    { $group: { _id: null, average: { $avg: '$rating' } } },
  ]);
  const rating = result ? Math.round(result.average * 10) / 10 : 0;
  await Restaurant.updateOne({ _id: restaurantId }, { rating });
};

export default mongoose.model('Review', reviewSchema);
