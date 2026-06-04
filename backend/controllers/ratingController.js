import TMDBService from '../models/movie.js';
import Rating from '../models/rating.js';

// Додавання рейтингу
export const addUserMovieRating = async (req, res) => {
  try {
    const { movie_id } = req.params;
    const { rating } = req.body;
    const userId = req.user.id; // Отримуємо з JWT токена

    const result = await Rating.addMovieRating(userId, movie_id, rating);
    res.json(result);
  } catch (error) {
    console.error('Error adding rating:', error);
    res.status(500).json({ message: error.message });
  }
};

// Видалення рейтингу
export const deleteUserMovieRating = async (req, res) => {
  try {
    const { rating_id } = req.params;
    const userId = req.user.id;

    const result = await Rating.deleteMovieRating(rating_id, userId);
    res.json({ success: result });
  } catch (error) {
    console.error('Error deleting rating:', error);
    res.status(500).json({ message: error.message });
  }
};

// Отримання середнього рейтингу фільму та кількості голосів
export const getMovieRating = async (req, res) => {
  try {
    const { movie_id } = req.params;

    // Перевіряємо існування фільму через TMDB API
    try {
      await TMDBService.getMovieDetails(movie_id);
    } catch (error) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const stats = await Rating.getRatings({
      movieId: movie_id,
      aggregate: true
    });
    
    // Отримуємо дані з dataValues
    const { vote_average, vote_count } = stats.dataValues;
    
    res.json({
      movie_id: movie_id,
      local_vote_average: vote_average || 0,
      local_vote_count: vote_count || 0
    });
  } catch (error) {
    console.error('Error getting movie rating:', error);
    res.status(500).json({ message: error.message });
  }
};

// Отримання рейтингу користувача для конкретного фільму
export const getUserMovieRating = async (req, res) => {
  try {
    const { movie_id } = req.params;
    const user_id = req.user.id;

    const rating = await Rating.getRatings({
      movieId: movie_id,
      userId: user_id
    });
    
    // Якщо рейтингів немає, повертаємо null
    if (!rating.results || rating.results.length === 0) {
      return res.json(null);
    }
    
    // Отримуємо дані з dataValues першого результату
    const userRating = rating.results[0].dataValues;
    res.json(userRating);
    
  } catch (error) {
    console.error('Error getting user movie rating:', error);
    res.status(500).json({ message: error.message });
  }
};

// Отримання всіх рейтингів користувача з фільтрами
export const getUserMovieRatings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      page = 1, 
      limit = 10, 
      sortBy = 'createdAt', // createdAt або rating
      sortOrder = 'DESC',   // ASC або DESC
      minRating = 0,
      maxRating = 10
    } = req.query;

    const ratings = await Rating.getRatings({
      userId,
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder,
      minRating: parseFloat(minRating),
      maxRating: parseFloat(maxRating)
    });

    res.json({
      results: ratings.results,
      total: ratings.total,
      page: parseInt(page),
      totalPages: Math.ceil(ratings.total / parseInt(limit))
    });
  } catch (error) {
    console.error('Error getting user ratings:', error);
    res.status(500).json({ message: error.message });
  }
};