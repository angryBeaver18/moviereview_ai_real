import express from 'express';
import {
  createMovieReview,
  deleteMovieReview,
  getUserMovieReviews,
  getUserMovieReview,
  getMovieReviews,
  getMovieReviewStats,
  addMovieReviewFeedback,
  deleteMovieReviewById
} from '../controllers/reviewController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js'

// Роутер для публічних маршрутів
const publicRouter = express.Router();

publicRouter.use((req, res, next) => {
  console.log('\n=== Incoming Request To Review Route ===');
  console.log(`${req.method} ${req.url}`);
  console.log('=====================\n');
  next();
});

// Додаємо логування для конкретного маршруту
publicRouter.get('/movies/:movie_id', getMovieReviews);
publicRouter.get('/user/:user_id', getUserMovieReviews);

// Роутер для захищених маршрутів
const protectedRouter = express.Router();
protectedRouter.use(authMiddleware);

// Захищені маршрути
protectedRouter.post('/movies/:movie_id/user', createMovieReview);
protectedRouter.get('/movies/:movie_id/user', getUserMovieReview);
protectedRouter.delete('/:review_id', deleteMovieReview);
protectedRouter.post('/:review_id/feedback', addMovieReviewFeedback);

const adminRouter = express.Router();
adminRouter.use(adminMiddleware);
adminRouter.delete('/:review_id', deleteMovieReviewById);

export { publicRouter, protectedRouter, adminRouter }; 