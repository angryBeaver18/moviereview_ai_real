import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { getMovieReviews } from '../../api/Review';
import ReviewCard from './ReviewCard';
import './ReviewsList.css';

const MovieReviews = ({ movie }) => {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getMovieReviews(movie.id);
      setReviews(response.results);
    } catch (error) {
      console.error('Reviews load error:', error);
      setError('Can\'t load reviews');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!movie?.id) {
      setError('Movie ID is required');
      setIsLoading(false);
      return;
    }

    fetchReviews();

    // Listen for review creation events
    const handleReviewCreated = () => {
      fetchReviews();
    };

    window.addEventListener('reviewCreated', handleReviewCreated);
    return () => {
      window.removeEventListener('reviewCreated', handleReviewCreated);
    };
  }, [movie?.id]);

  if (!movie?.id) {
    return <div className="error-message">Movie ID is required</div>;
  }

  if (isLoading) {
    return <div className="loading">Loading reviews...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="reviews-section">
      {!reviews || reviews.length === 0 ? (
        <p className="no-reviews">No reviews yet</p>
      ) : (
        <div className="reviews-list">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}  
    </div>
  );
};

MovieReviews.propTypes = {
  movie: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired
  })
};

MovieReviews.defaultProps = {
  movie: null
};

export default MovieReviews; 