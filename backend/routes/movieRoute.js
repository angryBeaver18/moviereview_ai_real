import express from 'express';
import {
  searchMovies,
  getMovieDetails,
  getTopRatedMovies,
  getPopularMovies,
  getNowPlayingMovies,
  getUpcomingMovies
} from '../controllers/movieController.js';

const router = express.Router();

router.use((req, res, next) => {
  console.log('\n=== Incoming Request To Movie Route ===');
  console.log(`${req.method} ${req.url}`);
  console.log('=====================\n');
  next();
});

// Публічні маршрути
router.get('/search', searchMovies);
router.get('/top_rated', getTopRatedMovies);
router.get('/popular', getPopularMovies);
router.get('/now_playing', getNowPlayingMovies);
router.get('/upcoming', getUpcomingMovies);
router.get('/:movie_id', getMovieDetails);


export default router;
