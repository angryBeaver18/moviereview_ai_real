import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import ReviewCard from './ReviewCard';
import { getMovieReviews } from '../../api/Review';
import './ReviewsList.css';

const ReviewsList = ({ movieId, onReviewDeleted, newReview }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getMovieReviews(movieId);
      setReviews(response.results || []);
    } catch (err) {
      setError('Error loading reviews');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [movieId]);

  useEffect(() => {
    if (newReview.User) {
      setReviews(prevReviews => {
        const updatedReviews = [...prevReviews];
        if (updatedReviews.length > 0) {
          updatedReviews[0] = newReview;
        } else {
          updatedReviews.push(newReview);
        }
        return updatedReviews;
      });
    }
  }, [newReview]);

  const handleReviewDeleted = (reviewId) => {
    setReviews(prevReviews => prevReviews.filter(review => review.id !== reviewId));
    if (onReviewDeleted) {
      onReviewDeleted(reviewId);
    }
  };

  if (loading) return <div className="loading">Loading reviews...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!Array.isArray(reviews)) return <div className="no-reviews">No reviews yet</div>;

  return (
    <div className="reviews-section">
      {reviews.length === 0 ? (
        <p className="no-reviews">No reviews yet</p>
      ) : (
        <div className="reviews-list">
          {reviews.map((review) => (
            review && review.Rating ? (
              <ReviewCard 
                key={review.id} 
                review={review}
                onDelete={handleReviewDeleted}
              />
            ) : null
          ))}
        </div>
      )}  
    </div>
  );
};

ReviewsList.propTypes = {
  movieId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onReviewDeleted: PropTypes.func,
  newReview: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    created_at: PropTypes.string.isRequired,
    user: PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired
    }).isRequired,
    Rating: PropTypes.shape({
      rating: PropTypes.number.isRequired
    }).isRequired
  })
};

export default ReviewsList; 