import Review from '../models/Review.js';
import Restaurant from '../models/Restaurant.js';
import { AppError } from '../utils/AppError.js';
import { parsePagination, parseSort, pick, sendPage } from '../utils/query.js';

const findReview = async (id) => {
  const review = await Review.findById(id);
  if (!review) throw new AppError('Review not found', 404);
  return review;
};

const checkRestaurant = async (id) => {
  const exists = await Restaurant.exists({ _id: id });
  if (!exists) throw new AppError('Restaurant not found', 404);
};

// 16. GET /api/restaurants/:restaurantId/reviews. Newest first.
export const getReviews = async (req, res) => {
  const { restaurantId } = req.params;
  const { rating, sort } = req.query;
  const paging = parsePagination(req.query);
  const filter = { restaurant: restaurantId };

  if (rating !== undefined) {
    if (!['1', '2', '3', '4', '5'].includes(rating)) throw new AppError('Rating must be from 1 to 5', 400);
    filter.rating = Number(rating);
  }
  const sortBy = parseSort(sort, ['rating', '-rating'], '-createdAt');

  await checkRestaurant(restaurantId);
  await sendPage(res, Review, filter, paging, sortBy);
};

// 17. POST /api/restaurants/:restaurantId/reviews. The restaurant id comes from the URL.
export const createReview = async (req, res) => {
  const { restaurantId } = req.params;
  await checkRestaurant(restaurantId);

  const review = await Review.create({
    ...pick(req.body || {}, ['rating', 'comment']),
    customerName: req.user.name,
    user: req.user._id,
    restaurant: restaurantId,
  });
  await Review.updateRestaurantRating(restaurantId);

  res.status(201).json({ success: true, data: review });
};

// 18. GET /api/reviews/:id
export const getReview = async (req, res) => {
  const review = await Review.findById(req.params.id).populate('restaurant', 'name');
  if (!review) throw new AppError('Review not found', 404);
  res.json({ success: true, data: review });
};

// 19. PATCH /api/reviews/:id. Only rating and comment can change.
export const updateReview = async (req, res) => {
  const review = await findReview(req.params.id);
  if (String(review.user) !== String(req.user._id)) {
    throw new AppError('You can only change your own review', 403);
  }
  review.set(pick(req.body || {}, ['rating', 'comment']));
  await review.save();
  await Review.updateRestaurantRating(review.restaurant);

  res.json({ success: true, data: review });
};

// 20. DELETE /api/reviews/:id
export const deleteReview = async (req, res) => {
  const review = await findReview(req.params.id);
  if (String(review.user) !== String(req.user._id) && !['staff', 'admin'].includes(req.user.role)) {
    throw new AppError('You can only delete your own review', 403);
  }
  await review.deleteOne();
  await Review.updateRestaurantRating(review.restaurant);

  res.json({ success: true, message: 'Review deleted' });
};
