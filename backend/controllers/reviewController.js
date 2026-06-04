import Rating from '../models/rating.js';
import Review from '../models/review.js';
import User from '../models/user.js';
import ReviewFeedback from '../models/reviewFeedback.js';

// Создание отзыва
export const createMovieReview = async (req, res) => {
  try {
    const user_id = req.user.id;
    const movie_id = req.params.movie_id;
    const { title, content } = req.body;

    // Валидация входных данных
    if (!title || !content) {
      return res.status(400).json({ message: 'Title, content and rating are required' });
    }

    const rating = await Rating.getRatings({
      movieId: movie_id,
      userId: user_id
    });

    const review = await Review.addReview(user_id, movie_id, { 
      title, 
      content, 
      rating_id: rating.results[0].id
    });

    res.status(201).json(review);
  } catch (error) {
    if (error.message === 'You have already reviewed this movie') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

// Удаление отзыва
export const deleteMovieReview = async (req, res) => {
  try {
    const review_id = parseInt(req.params.review_id);
    if (isNaN(review_id)) {
      return res.status(400).json({ message: 'Invalid review ID' });
    }

    const user_id = req.user.id;

    const options = req.user.role === 'admin' 
      ? { where: { id: review_id } }
      : { where: { id: review_id, user_id: user_id } };

    const review = await Review.findOne(options);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    await ReviewFeedback.destroy({
      where: { review_id: review_id }
    });

    await Review.deleteReview(review_id);
    
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteMovieReviewById = async (req, res) => {
  try {
    const review_id = req.params.review_id;

    // Видаляємо всі фідбеки рецензії
    await ReviewFeedback.destroy({
      where: { review_id: review_id }
    });

    await Review.deleteReview(review_id);

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Получение всех отзывов пользователя
export const getUserMovieReviews = async (req, res) => {
  try {
    const userId = req.params.user_id;
    const reviews = await Review.getReviews({userId});
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Получение всех отзывов пользователя
export const getUserMovieReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const movieId = req.params.movie_id;
    const reviews = await Review.getReviews({ movieId, userId });
    if(reviews.results){
      res.json({massage : "No review found"})
    }
    else{
      res.json(reviews);
    }

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Получение отзывов на фильм
export const getMovieReviews = async (req, res) => {
  try {
    const movie_id = req.params.movie_id;
    const { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;

    const reviews = await Review.getReviews({
      movieId: movie_id,
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Получение статистики отзывов
export const getMovieReviewStats = async (req, res) => {
  try {
    const movieId = req.params.movieId;
    const stats = await Review.getReviewStats(movieId);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Додавання фідбеку до рецензії
export const addMovieReviewFeedback = async (req, res) => {
  try {
    const reviewId = req.params.review_id;
    const userId = req.user.id;
    const { isHelpful } = req.body;

    // Валідація вхідних даних
    // if (typeof isHelpful !== 'boolean') {
    //   return res.status(400).json({ message: 'isHelpful must be a boolean value' });
    // }

    // Перевіряємо чи існує рецензія
    const review = await Review.findOne({
      where: { id: reviewId },
      include: [{
        model: User,
        attributes: ['id', 'name']
      }]
    });

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Перевіряємо чи користувач не намагається оцінити свою рецензію
    if (review.user_id === userId) {
      return res.status(400).json({ message: 'You cannot rate your own review' });
    }


    const feedback = await ReviewFeedback.addFeedback(reviewId, userId, isHelpful);

    res.status(201).json(feedback)
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'You have already rated this review' });
    }
    console.error('Error adding review feedback:', error);
    res.status(500).json({ message: error.message });
  }
}; 