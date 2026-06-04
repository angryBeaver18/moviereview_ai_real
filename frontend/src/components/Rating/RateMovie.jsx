import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { addUserMovieRating } from '../../api/Rating';
import './RateMovie.css';

const RateMovie = ({ userRating, movieId, onRatingChange }) => {
  const [ratingValue, setRatingValue] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (userRating) {
      setRatingValue(userRating.rating);
    }
  }, [userRating]);

  const handleRating = async (newRating) => {
    try {
      setError(null);
      await addUserMovieRating(movieId, newRating);
      setRatingValue(newRating);
      if (onRatingChange) {
        onRatingChange({ rating: newRating, movie_id: movieId });
      }
    } catch (error) {
      console.error('Error adding rating:', error);
      setError('Failed to add rating');
    }
  };

  return (
    <div className="rating-container">
      <h3>Rate</h3>
      <div className="rating-stars">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
          <button
            key={star}
            className={`star ${star <= (hoverRating || ratingValue) ? 'active' : ''}`}
            onClick={() => handleRating(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            aria-label={`Rate ${star} out of 10`}
          >
            ★
          </button>
        ))}
      </div>
      {error && <p className="error-message">{error}</p>}
    </div>
  );
};

RateMovie.propTypes = {
  userRating: PropTypes.shape({
    rating: PropTypes.number,
    movie_id: PropTypes.number,
    user_id: PropTypes.number
  }),
  movieId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onRatingChange: PropTypes.func
};

export default RateMovie; 
