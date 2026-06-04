import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getMovieDetails } from '../../api/Movie';
import { getAiMovieRecommendations } from '../../api/AI';
import Loading from '../Common/Loading';
import RateMovie from '../Rating/RateMovie';
import MovieList from './MovieList';
import './MovieDetails.css';
import ReviewCreate from '../Review/ReviewCreate';
import RatingDisplay from '../Rating/RatingDisplay';
import { formatDate } from '../../api/utils';
import { getUserMovieRating } from '../../api/Rating';
import { getUserMovieReview } from '../../api/Review';
import ReviewsList from '../Review/ReviewsList';
import AiRecommendations from '../AI/AiRecommendations';

const MovieDetails = () => {
  const { movieId } = useParams();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [userRating, setUserRating] = useState(null);
  const [userReview, setUserReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

      const movieData = await getMovieDetails(movieId);
      setMovie(movieData);

        if (user) {
          const [userRatingData, userReviewData] = await Promise.all([
            getUserMovieRating(movieId),
            getUserMovieReview(movieId)
          ]);
          
          setUserRating(userRatingData);
          setUserReview(userReviewData);
        }
      } catch (err) {
        setError('Error loading data');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [movieId, user]);

  useEffect(() => {
    const fetchAiRecommendations = async () => {
      try {
        setAiLoading(true);
        setAiError(null);
        const data = await getAiMovieRecommendations(movieId);
        setAiRecommendations(data);
      } catch (err) {
        setAiError(err.message || 'AI error');
      } finally {
        setAiLoading(false);
      }
    };

    fetchAiRecommendations();
  }, [movieId]);

  const handleReviewCreated = (newReview) => {
    setUserReview(newReview);
    // setReviews(prevReviews => [newReview, ...prevReviews]);
  };

  if (loading) return <Loading />;
  if (error) return <div className="error-message">{error}</div>;
  if (!movie) return <div className="error">Movie not found</div>;

  return (
    <div className="movie-details">
      <div className="movie-header">
        <img 
          className="movie-header-back" 
          src={movie.backdrop_path} 
          alt={`${movie.title} backdrop`} 
        />
        <div className="movie-poster">
          <img 
            src={movie.poster_path} 
            alt={`${movie.title} poster`} 
          />
        </div>
        <div className="movie-info">
          <h1>{movie.title}</h1>
          <div className="movie-meta">
            <span>{formatDate(movie.release_date, true)}</span>
            <span>{movie.runtime} min.</span>
          </div>
          <p className="movie-description">{movie.overview}</p>

          <div className="ratings-container">

            <div className="rating-item">
              <RatingDisplay 
                rating={movie.vote_average} 
                votesCount={movie.vote_count} 
                title="TMDB"
              />
            </div>
            <div className="rating-item">
              <RatingDisplay 
                rating={movie.local_vote_average} 
                votesCount={movie.local_vote_count} 
                title="MR"
              />
            </div>

            {user && <div className='rate-movie-container'>
              <RateMovie 
                userRating={userRating}
                movieId={movieId}
                onRatingChange={setUserRating}
              />
            </div>}

          </div>
        </div>
      </div>

      <div className="movie-content">
        <AiRecommendations
          title="AI-рекомендації до цього фільму"
          data={aiRecommendations}
          loading={aiLoading}
          error={aiError}
        />

        <section className="movie-reviews">
          <h2>Reviews</h2>
          {user && (
            <ReviewCreate 
              movieId={movieId}
              userRating={userRating}
              onReviewCreated={handleReviewCreated}
            />
          )}

          <ReviewsList 
            movieId={movie.id}
            newReview={userReview}
          />
        </section>

        {movie.recommendations?.results?.length > 0 && (
          <MovieList 
            title='You may also like' 
            movies={movie.recommendations.results}
          />
        )}
      </div>
    </div>
  );
};

export default MovieDetails; 