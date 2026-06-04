import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import ReviewCard from './ReviewCard';
import MovieCard from '../Movie/MovieCard';
import { getMovieDetails } from '../../api/Movie';
import './ReviewsList.css';

const ProfileReviewList = ({ reviews, isOwnProfile, onDeleteReview }) => {
    const [moviesData, setMoviesData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMoviesData = async () => {
            try {
                setLoading(true);
                setError(null);
                
                const moviesPromises = reviews.map(review => 
                    getMovieDetails(review.movie_id)
                        .then(movie => ({ [review.movie_id]: movie }))
                        .catch(err => {
                            console.error(`Error fetching movie ${review.movie_id}:`, err);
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

        if (reviews && reviews.length > 0) {
            fetchMoviesData();
        }
    }, [reviews]);

    if (!reviews || reviews.length === 0) {
        return <p className="empty-state">Немає рецензій</p>;
    }

    if (loading) {
        return <div className="loading">Завантаження фільмів...</div>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    return (
        <div className="reviews-list">
            {reviews.map(review => {
                const movie = moviesData[review.movie_id];
                if (!movie) return null;

                return (
                    <div key={review.id} className="review-with-movie">
                        <ReviewCard 
                            review={review}
                            isOwnReview={isOwnProfile}
                            onDelete={onDeleteReview}
                        />
                        <MovieCard movie={movie} />
                    </div>
                );
            })}
        </div>
    );
};

ProfileReviewList.propTypes = {
    reviews: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.number.isRequired,
            movie_id: PropTypes.number.isRequired,
            User: PropTypes.shape({
                name: PropTypes.string.isRequired
            }).isRequired,
            title: PropTypes.string.isRequired,
            content: PropTypes.string.isRequired,
            Rating: PropTypes.shape({
                rating: PropTypes.number.isRequired
            }).isRequired,
            createdAt: PropTypes.string.isRequired,
            helpful_votes: PropTypes.number.isRequired,
            total_votes: PropTypes.number.isRequired
        })
    ).isRequired,
    isOwnProfile: PropTypes.bool.isRequired,
    onDeleteReview: PropTypes.func.isRequired
};

export default ProfileReviewList;
