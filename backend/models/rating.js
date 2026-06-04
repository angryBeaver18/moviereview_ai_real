import { DataTypes, Op } from 'sequelize';
import mysequelize from '../db/db-connect.js';
import User from './user.js';

const Rating = mysequelize.define('Rating', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  movie_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  rating: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
      max: 10
    }
  }
}, {
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'movie_id']
    },
    {
      fields: ['movie_id']
    }
  ]
});

Rating.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(Rating, { foreignKey: 'user_id' });

Rating.addMovieRating = async function(user_id, movie_id, rating) {
  try {
    const [ratingRecord] = await Rating.upsert({
      user_id,
      movie_id,
      rating
    }, {
      returning: true
    });
    return ratingRecord;
  } catch (error) {
    console.error('Error adding movie rating:', error);
    throw error;
  }
};

Rating.deleteMovieRating = async function(id, user_id) {
  try {
    // Спочатку видаляємо пов'язану рецензію
    await mysequelize.models.Review.destroy({
      where: { rating_id: id }
    });

    // Потім видаляємо сам рейтинг
    const deleted = await Rating.destroy({
      where: { id, user_id }
    });
    return deleted > 0;
  } catch (error) {
    console.error('Error deleting movie rating:', error);
    throw error;
  }
};

Rating.getRatings = async function(options = {}) {
  const {
    movieId = null,
    userId = null,
    page = 1,
    limit = 10,
    sortBy = 'created_at',
    sortOrder = 'DESC',
    minRating = 0,
    maxRating = 10,
    timeRange = 'all', // 'day', 'week', 'month', 'year', 'all'
    aggregate = false, // Якщо true - повертає статистику замість списку
    minVotes = 0,
    groupBy = null // 'movie_id' для отримання топ фільмів
  } = options;

  const where = {};

  // Додаємо фільтри
  if (movieId) where.movie_id = movieId;
  if (userId) where.user_id = userId;
  
  // Фільтр за рейтингом
  where.rating = {
    [Op.between]: [minRating, maxRating]
  };

  // Додаємо фільтр за часом
  if (timeRange !== 'all') {
    const now = new Date();
    let startDate;
    
    switch(timeRange) {
      case 'day':
        startDate = new Date(now.setDate(now.getDate() - 1));
        break;
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case 'year':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
        break;
    }
    
    where.created_at = {
      [Op.gte]: startDate
    };
  }

  try {
    if (aggregate) {
      // Отримання статистики
      const stats = await Rating.findAll({
        where,
        attributes: [
          [mysequelize.fn('COUNT', mysequelize.col('id')), 'vote_count'],
          [mysequelize.fn('AVG', mysequelize.col('rating')), 'vote_average'],
        ],
        having: minVotes > 0 ? mysequelize.literal(`COUNT(*) >= ${minVotes}`) : undefined
      });
      return stats[0];
    } else if (groupBy === 'movie_id') {
      // Отримання топ фільмів
      const topMovies = await Rating.findAll({
        where,
        attributes: [
          'movie_id',
          [mysequelize.fn('AVG', mysequelize.col('rating')), 'average_rating'],
          [mysequelize.fn('COUNT', mysequelize.col('id')), 'rating_count'],
          [mysequelize.fn('COUNT', mysequelize.fn('DISTINCT', mysequelize.col('user_id'))), 'unique_voters']
        ],
        group: ['movie_id'],
        having: minVotes > 0 ? mysequelize.literal(`COUNT(*) >= ${minVotes}`) : undefined,
        order: [[mysequelize.literal('average_rating'), 'DESC']],
        limit
      });
      return {
        movies: topMovies,
        total: topMovies.length
      };
    } else {
      // Отримання списку рейтингів
      const offset = (page - 1) * limit;
      const ratings = await Rating.findAndCountAll({
        where,
        include: [{
          model: User,
          attributes: ['id', 'name']
        }],
        order: [[sortBy, sortOrder]],
        limit,
        offset
      });

      return {
        results: ratings.rows,
        total: ratings.count,
        page,
        totalPages: Math.ceil(ratings.count / limit)
      };
    }
  } catch (error) {
    console.error('Error getting ratings:', error);
    throw error;
  }
};


export default Rating; 