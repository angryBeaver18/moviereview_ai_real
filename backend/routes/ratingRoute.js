import express from 'express';
import {
  addUserMovieRating,
  deleteUserMovieRating,
  getMovieRating,
  getUserMovieRating,
  getUserMovieRatings,
} from '../controllers/ratingController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';



// Роутер для публічних маршрутів
const publicRouter = express.Router();

publicRouter.use((req, res, next) => {
  console.log('\n=== Incoming Request To Rating Route ===');
  console.log(`${req.method} ${req.url}`);
  console.log('=====================\n');
  next();
});

publicRouter.get('/movies/:movie_id', getMovieRating)

// Роутер для захищених маршрутів
const protectedRouter = express.Router();
protectedRouter.use(authMiddleware);

// Захищені маршрути
protectedRouter.get('/movies/:movie_id/user', getUserMovieRating);
protectedRouter.post('/movies/:movie_id/user', addUserMovieRating);
protectedRouter.delete('/:rating_id/user', deleteUserMovieRating);
protectedRouter.get('/user', getUserMovieRatings);

export { publicRouter, protectedRouter };