import { DataTypes, Op } from 'sequelize';
import mysequelize from '../db/db-connect.js';
import User from './user.js';
import Rating from './rating.js';

const Review = mysequelize.define('Review', {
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
  rating_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Ratings',
      key: 'id'
    }
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [1, 100]
    }
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      len: [10, 5000]
    }
  },
  helpful_votes: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  total_votes: {
    type: DataTypes.INTEGER,
    defaultValue: 0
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
    },
    {
      fields: ['rating_id']
    },
    {
      fields: ['helpful_votes']
    }
  ]
});

// Встановлюємо зв'язки
Review.belongsTo(User, { foreignKey: 'user_id' });
Review.belongsTo(Rating, { foreignKey: 'rating_id' });

// Імпортуємо ReviewFeedback після визначення моделі Review
// import ReviewFeedback from './reviewFeedback.js';
// Review.hasMany(ReviewFeedback, { foreignKey: 'review_id' });
// ReviewFeedback.belongsTo(Review, { foreignKey: 'review_id' });

Review.addReview = async function(userId, movieId, reviewData) {
  const { title, content, rating_id } = reviewData;
  
  try {
    const [review, created] = await Review.upsert({
      user_id: userId,
      movie_id: movieId,
      rating_id,
      title,
      content,
      total_votes: 0,
      helpful_votes: 0
    }, {
      
      returning: true
    });

    // Отримуємо рецензію з включеними даними
    return await Review.findOne({
      where: { id: review.id },
      include: [
        {
          model: User,
          attributes: ['id', 'name']
        },
        {
          model: Rating,
          attributes: ['rating']
        }
      ]
    });
  } catch (error) {
    console.error('Error adding/updating review:', error);
    throw error;
  }
};

Review.deleteReview = async function(reviewId) {
  try {
    const review = await Review.findOne({
      where: { id: reviewId }
    });
    
    if (!review) {
      throw new Error('Review not found');
    }
    
    return await review.destroy();
  } catch (error) {
    console.error('Error deleting review:', error);
    throw error;
  }
};

Review.getReviews = async function(options = {}) {
  const {
    movieId = null,
    page = 1,
    limit = 10,
    sortBy = 'created_at',
    sortOrder = 'DESC',
    minRating = 0,
    maxRating = 10,
    searchQuery = '',
    helpfulOnly = false,
    userId = null,
    minVotes = 0
  } = options;

  const where = {}

  const offset = (page - 1) * limit;
  if(movieId){
    where.movie_id = movieId;
  }

  // Додаємо фільтри
  if (searchQuery) {
    where[Op.or] = [
      { title: { [Op.like]: `%${searchQuery}%` } },
      { content: { [Op.like]: `%${searchQuery}%` } }
    ];
  }

  if (helpfulOnly) {
    where.helpful_votes = { [Op.gt]: 0 };
  }

  if (userId) {
    where.user_id = userId;
  }

  if (minVotes > 0) {
    where.total_votes = { [Op.gte]: minVotes };
  }

  try {
    // Спочатку отримуємо загальну кількість рецензій
    const totalCount = await Review.count({
      where,
      include: [{
        model: Rating,
        attributes: [],
        where: minRating > 0 || maxRating < 10 ? {
          rating: {
            [Op.between]: [minRating, maxRating]
          }
        } : {}
      }],
      distinct: true
    });

    // Потім отримуємо сторінку з рецензіями
    const { rows } = await Review.findAndCountAll({
      where,
      include: [
        {
          model: User,
          attributes: ['id', 'name']
        },
        {
          model: Rating,
          attributes: ['rating'],
          where: minRating > 0 || maxRating < 10 ? {
            rating: {
              [Op.between]: [minRating, maxRating]
            }
          } : {}
        }
      ],
      order: [[sortBy, sortOrder]],
      limit,
      offset,
      distinct: true
    });

    return {
      results: rows,
      page,
      total_results: totalCount,
      total_pages: Math.ceil(totalCount / limit),
    };
  } catch (error) {
    console.error('Error getting movie reviews:', error);
    throw error;
  }
};

// Review.addFeedback = async function(reviewId, userId, isHelpful) {
//   try {
//     const [feedback, created] = await ReviewFeedback.upsert({
//       review_id: reviewId,
//       user_id: userId,
//       is_helpful: isHelpful
//     });

//     // Отримуємо рецензію
//     const review = await Review.findByPk(reviewId);
//     if (!review) return;

//     if (created) {
//       // Новий відгук - додаємо голос
//       review.total_votes += 1;
//       if (isHelpful) {
//         review.helpful_votes += 1;
//       }
//     } else{
//       // Оновлений відгук - перевіряємо чи змінився isHelpful
      
//       if (feedback) {
//         if (isHelpful) {
//           review.helpful_votes += 1;
//         } else {
//           review.helpful_votes -= 1;
//         }
//       }
//     }

//     await review.save();
//     return feedback;
//   } catch (error) {
//     console.error('Error adding review feedback:', error);
//     throw error;
//   }
// };

// Review.getReviewStats = async function(options = {}) {
//   const { 
//     movieId = null, 
//     userId = null,
//     timeRange = 'all' // 'day', 'week', 'month', 'year', 'all'
//   } = options;

//   try {
//     const where = {};
//     if (movieId) where.movie_id = movieId;
//     if (userId) where.user_id = userId;

//     // Додаємо фільтр за часом
//     if (timeRange !== 'all') {
//       const now = new Date();
//       let startDate;
      
//       switch(timeRange) {
//         case 'day':
//           startDate = new Date(now.setDate(now.getDate() - 1));
//           break;
//         case 'week':
//           startDate = new Date(now.setDate(now.getDate() - 7));
//           break;
//         case 'month':
//           startDate = new Date(now.setMonth(now.getMonth() - 1));
//           break;
//         case 'year':
//           startDate = new Date(now.setFullYear(now.getFullYear() - 1));
//           break;
//       }
      
//       where.created_at = {
//         [Op.gte]: startDate
//       };
//     }

//     const stats = await Review.findAll({
//       where,
//       include: [{
//         model: Rating,
//         attributes: ['rating']
//       }],
//       attributes: [
//         [mysequelize.fn('COUNT', mysequelize.col('Review.id')), 'total_reviews'],
//         [mysequelize.fn('AVG', mysequelize.col('Rating.rating')), 'average_rating'],
//         [mysequelize.fn('SUM', mysequelize.col('Review.helpful_votes')), 'total_helpful_votes'],
//         [mysequelize.fn('SUM', mysequelize.col('Review.total_votes')), 'total_feedback_votes'],
//         [mysequelize.fn('COUNT', mysequelize.fn('DISTINCT', mysequelize.col('Review.user_id'))), 'unique_reviewers']
//       ]
//     });
//     return stats[0];
//   } catch (error) {
//     console.error('Error getting review stats:', error);
//     throw error;
//   }
// };

// Review.getPopularReviews = async function(options = {}) {
//   const { 
//     movieId = null,
//     timeRange = 'all',
//     limit = 10,
//     minVotes = 5
//   } = options;

//   try {
//     const where = {};
//     if (movieId) where.movie_id = movieId;

//     // Додаємо фільтр за часом
//     if (timeRange !== 'all') {
//       const now = new Date();
//       let startDate;
      
//       switch(timeRange) {
//         case 'day':
//           startDate = new Date(now.setDate(now.getDate() - 1));
//           break;
//         case 'week':
//           startDate = new Date(now.setDate(now.getDate() - 7));
//           break;
//         case 'month':
//           startDate = new Date(now.setMonth(now.getMonth() - 1));
//           break;
//         case 'year':
//           startDate = new Date(now.setFullYear(now.getFullYear() - 1));
//           break;
//       }
      
//       where.created_at = {
//         [Op.gte]: startDate
//       };
//     }

//     return await Review.findAll({
//       where,
//       include: [
//         {
//           model: User,
//           attributes: ['id', 'name']
//         },
//         {
//           model: Rating,
//           attributes: ['rating']
//         }
//       ],
//       having: mysequelize.literal(`"Review"."total_votes" >= ${minVotes}`),
//       order: [
//         [mysequelize.literal('"Review"."helpful_votes"::float / NULLIF("Review"."total_votes", 0)'), 'DESC'],
//         ['helpful_votes', 'DESC']
//       ],
//       limit
//     });
//   } catch (error) {
//     console.error('Error getting popular reviews:', error);
//     throw error;
//   }
// };

// Review.getReviewTrends = async function(options = {}) {
//   const { 
//     movieId = null,
//     timeRange = 'month',
//     interval = 'day' // 'hour', 'day', 'week', 'month'
//   } = options;

//   try {
//     const where = {};
//     if (movieId) where.movie_id = movieId;

//     // Визначаємо часовий діапазон
//     const now = new Date();
//     let startDate;
    
//     switch(timeRange) {
//       case 'day':
//         startDate = new Date(now.setDate(now.getDate() - 1));
//         break;
//       case 'week':
//         startDate = new Date(now.setDate(now.getDate() - 7));
//         break;
//       case 'month':
//         startDate = new Date(now.setMonth(now.getMonth() - 1));
//         break;
//       case 'year':
//         startDate = new Date(now.setFullYear(now.getFullYear() - 1));
//         break;
//     }

//     where.created_at = {
//       [Op.gte]: startDate
//     };

//     // Визначаємо групування за часом
//     let timeFormat;
//     switch(interval) {
//       case 'hour':
//         timeFormat = "YYYY-MM-DD HH24:00";
//         break;
//       case 'day':
//         timeFormat = "YYYY-MM-DD";
//         break;
//       case 'week':
//         timeFormat = "YYYY-WW";
//         break;
//       case 'month':
//         timeFormat = "YYYY-MM";
//         break;
//     }

//     return await Review.findAll({
//       where,
//       attributes: [
//         [mysequelize.fn('to_char', mysequelize.col('created_at'), timeFormat), 'time'],
//         [mysequelize.fn('COUNT', mysequelize.col('id')), 'review_count'],
//         [mysequelize.fn('AVG', mysequelize.col('Rating.rating')), 'average_rating']
//       ],
//       include: [{
//         model: Rating,
//         attributes: []
//       }],
//       group: [mysequelize.fn('to_char', mysequelize.col('created_at'), timeFormat)],
//       order: [[mysequelize.fn('to_char', mysequelize.col('created_at'), timeFormat), 'ASC']]
//     });
//   } catch (error) {
//     console.error('Error getting review trends:', error);
//     throw error;
//   }
// };

export default Review; 