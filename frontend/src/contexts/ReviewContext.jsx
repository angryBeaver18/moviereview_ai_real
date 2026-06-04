import React, { createContext, useContext, useState, useCallback } from 'react';
import { movieService } from '../services/movieService';

const ReviewContext = createContext(null);

export const ReviewProvider = ({ children }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getMovieReviews = useCallback(async (movieId) => {
    try {
      setLoading(true);
      setError(null);
      const results = await movieService.getMovieReviews(movieId);
      setReviews(results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createReview = useCallback(async (movieId, reviewData) => {
    try {
      setLoading(true);
      setError(null);
      const newReview = await movieService.createReview(movieId, reviewData);
      setReviews(prev => [...prev, newReview]);
      return newReview;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateReview = useCallback(async (reviewId, reviewData) => {
    try {
      setLoading(true);
      setError(null);
      const updatedReview = await movieService.updateReview(reviewId, reviewData);
      setReviews(prev => prev.map(review => 
        review.id === reviewId ? updatedReview : review
      ));
      return updatedReview;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const value = {
    reviews,
    loading,
    error,
    getMovieReviews,
    createReview,
    updateReview
  };

  return <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>;
};

export const useReview = () => {
  const context = useContext(ReviewContext);
  if (!context) {
    throw new Error('useReview must be used within a ReviewProvider');
  }
  return context;
}; 