import TMDBService from '../models/movie.js';

// Поиск фильмов
export const searchMovies = async (req, res) => {
  try {
    const { searchQuery, page = 1, limit = 30 } = req.query;
    const movies = await TMDBService.searchMovies(searchQuery);
    res.json(movies);
  } catch (error) {
    console.error('Error searching movies:', error);
    res.status(500).json({ message: error.message });
  }
};

// Получение деталей фильма
export const getMovieDetails = async (req, res) => {
  try {
    const { movie_id } = req.params;
    const movie = await TMDBService.getMovieDetails(movie_id);
    
    // Отримуємо рекомендації
    const recommendations = await TMDBService.getMovieRecommendations(movie_id);

    res.json({
      ...movie,
      recommendations
    });
  } catch (error) {
    console.error('Error getting movie details:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getMovieRecommendations = async (req, res) => {
  try {
    const { movie_id } = req.params;
    const recommendations = await TMDBService.getMovieRecommendations(movie_id);
    res.json(recommendations);
  } catch (error) {
    console.error('Error getting movie recommendations:', error);
    res.status(500).json({ message: error.message });
  }
};

// Отримання топ фільмів
export const getTopRatedMovies = async (req, res) => {
  try {
    const movies = await TMDBService.getTopRatedMovies();
    res.json(movies);
  } catch (error) {
    console.error('Error getting top rated movies:', error);
    res.status(500).json({ message: error.message });
  }
};

// Отримання популярних фільмів
export const getPopularMovies = async (req, res) => {
  try {
    const movies = await TMDBService.getPopularMovies();
    res.json(movies);
  } catch (error) {
    console.error('Error getting popular movies:', error);
    res.status(500).json({ message: error.message });
  }
};

// Отримання фільмів, що зараз в прокаті
export const getNowPlayingMovies = async (req, res) => {
  try {
    const movies = await TMDBService.getNowPlayingMovies();
    res.json(movies);
  } catch (error) {
    console.error('Error getting now playing movies:', error);
    res.status(500).json({ message: error.message });
  }
};

// Отримання майбутніх фільмів
export const getUpcomingMovies = async (req, res) => {
  try {
    const movies = await TMDBService.getUpcomingMovies();
    res.json(movies);
  } catch (error) {
    console.error('Error getting upcoming movies:', error);
    res.status(500).json({ message: error.message });
  }
};
