import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import RatingDisplay from './RatingDisplay';
import MovieCard from '../Movie/MovieCard';
import { getMovieDetails } from '../../api/Movie';
import RateMovie from './RateMovie';
// import './Rating.css';

const ProfileRatingList = ({ ratings, maxItems }) => {
    const [moviesData, setMoviesData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMoviesData = async () => {
            try {
                setLoading(true);
                setError(null);
                
                const moviesPromises = ratings.map(rating => 
                    getMovieDetails(rating.movie_id)
                        .then(movie => ({ [rating.movie_id]: movie }))
                        .catch(err => {
                            console.error(`Error fetching movie ${rating.movie_id}:`, err);
                            return null;
                        })
                );

                const moviesResults = await Promise.all(moviesPromises);
                const moviesMap = moviesResults.reduce((acc, curr) => {
                    if (curr) {
                        return { ...acc, ...curr };
                    }
                    return acc;
                }, {});

                setMoviesData(moviesMap);
            } catch (err) {
                setError('Помилка при завантаженні даних фільмів');
                console.error('Error fetching movies:', err);
            } finally {
                setLoading(false);
            }
        };

        if (ratings && ratings.length > 0) {
            fetchMoviesData();
        }
    }, [ratings]);

    if (!ratings || ratings.length === 0) {
        return <p className="empty-state">Немає оцінок</p>;
    }

    if (loading) {
        return <div className="loading">Завантаження фільмів...</div>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    const displayRatings = maxItems ? ratings.slice(0, maxItems) : ratings;

    return (
        <div className="ratings-list">
            {displayRatings.map(rating => {
                const movie = moviesData[rating.movie_id];
                if (!movie) return null;

                return (
                    <div key={rating.id} className="rating-with-movie">
                        <RateMovie userRating={rating} movieId={movie.id}/>
                        <RatingDisplay rating={rating.rating} />
                        <MovieCard movie={movie} />
                    </div>
                );
            })}
        </div>
    );
};

ProfileRatingList.propTypes = {
    ratings: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.number.isRequired,
            rating: PropTypes.number.isRequired,
            movie_id: PropTypes.number.isRequired
        })
    ).isRequired,
    maxItems: PropTypes.number
};

ProfileRatingList.defaultProps = {
    maxItems: null
};

export default ProfileRatingList; 