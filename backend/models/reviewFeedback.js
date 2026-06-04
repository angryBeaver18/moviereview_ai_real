import { DataTypes } from 'sequelize';
import mysequelize from '../db/db-connect.js';
import User from './user.js';
import Review from './review.js';


// Модель для відгуків про рецензії
const ReviewFeedback = mysequelize.define('ReviewFeedback', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  review_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Reviews',
      key: 'id'
    }
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  is_helpful: {
    type: DataTypes.BOOLEAN,
    allowNull: false
  }
}, {
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['review_id', 'user_id']
    }
  ]
});

// Встановлюємо зв'язки
ReviewFeedback.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(ReviewFeedback, { foreignKey: 'user_id' });

Review.hasMany(ReviewFeedback, { foreignKey: 'review_id' });
ReviewFeedback.belongsTo(Review, { foreignKey: 'review_id' });

ReviewFeedback.addFeedback = async function(reviewId, userId, isHelpful) {
  try {
    // Спочатку знаходимо існуючий фідбек
    const existingFeedback = await ReviewFeedback.findOne({
      where: {
        review_id: reviewId,
        user_id: userId
      }
    });

    // Отримуємо рецензію
    const review = await Review.findByPk(reviewId);
    if (!review) return;

    if (existingFeedback) {
      // Якщо фідбек існує і значення is_helpful не змінилося, просто повертаємо його
      if (existingFeedback.is_helpful == isHelpful) {
        return existingFeedback;
      }

      // Якщо значення змінилося, оновлюємо фідбек
      existingFeedback.is_helpful = isHelpful;
      await existingFeedback.save();

      // Оновлюємо лічильники в рецензії
      if (isHelpful == true) {
        review.helpful_votes += 1;
      } else {
        review.helpful_votes -= 1;
      }
      await review.save();

      return existingFeedback;
    }

    // Якщо фідбеку немає, створюємо новий
    const feedback = await ReviewFeedback.create({
      review_id: reviewId,
      user_id: userId,
      is_helpful: isHelpful
    });

    // Оновлюємо лічильники в рецензії
    review.total_votes += 1;
    if (isHelpful) {
      review.helpful_votes += 1;
    }
    await review.save();

    return feedback;
  } catch (error) {
    console.error('Error adding review feedback:', error);
    throw error;
  }
};

export default ReviewFeedback; 