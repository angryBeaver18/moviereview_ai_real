import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getMovieDetails} from '../../api/Movie';
import Loading from '../Common/Loading';
import RateMovie from '../Rating/RateMovie';
import MovieReviews from '../Review/ReviewsList';
import MovieList from './MovieList';
import './MovieDetails.css';
import ReviewCreate from '../Review/ReviewCreate';
import RatingDisplay from '../Rating/RatingDisplay';
import { formatDate } from '../../api/utils';
import { getUserMovieRating } from '../../api/Rating';

const MovieDetails = () => {
  const { movieId } = useParams();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [userRating, setUserRating] = useState(null);

  useEffect(() => {
    const fetchMovieData = async () => {
      try {
        setLoading(true);
        const movieData = await getMovieDetails(movieId);
        setMovie(movieData);
        setRecommendations(movieData.recommendations?.results || []);
        if(user){
          const userRatingData = await getUserMovieRating(movieId);
          if(userRatingData){
            setUserRating(userRatingData);
          }
        }
      } catch (err) {
        setError(err.message || 'Error loading movie data');
      } finally {
        setLoading(false);
      }
    };

    fetchMovieData();
  }, [movieId]);

  if (loading) return <Loading />;
  if (error) return <div className="error-message">{error}</div>;
  if (!movie) return null;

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
        <section className="movie-reviews">
          <h2>Reviews</h2>
          {user && (
            <ReviewCreate 
              movieId={movieId}
              userRating={userRating}
              onReviewCreated={() => {
                // Trigger reviews refresh
                const event = new CustomEvent('reviewCreated');
                window.dispatchEvent(event);
              }}
            />
          )}
          <MovieReviews movie={movie} />
        </section>

        {recommendations && recommendations.length > 0 && (
          <MovieList 
            title='You may also like' 
            movies={recommendations}
          />
        )}
      </div>
    </div>
  );
};

export default MovieDetails; 