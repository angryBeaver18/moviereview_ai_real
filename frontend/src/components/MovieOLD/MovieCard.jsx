import React from 'react';
import { Link } from 'react-router-dom';
import './MovieCard.css';
import RatingDisplay from '../Rating/RatingDisplay';

const MovieCard = ({ movie }) => {

    // const localRating = getMovieRating(movie.id);

    return (
        <Link 
            to={`/movie/${movie.id}`} 
            className="movie-link"
        >
            <div className="movie-card">
                <img
                    className="movie-card-poster"
                    src={movie.poster_path || 'https://via.placeholder.com/200x300'}
                    alt={movie.title}
                />
                <div className="movie-card-info">
                    <h3 className="movie-title">
                        {movie.title}
                    </h3>
                    <p className="movie-year">
                        {new Date(movie.release_date).getFullYear()}
                    </p>
                    <p className="movie-rating-mini">
                        <RatingDisplay rating={movie.local_vote_average} votesCount={movie.local_vote_count} title="MR" />
                    </p>
                    <p className="movie-rating-mini">
                        <RatingDisplay rating={movie.vote_average} votesCount={movie.vote_count} title="TMDB"/>
                    </p>
                </div>
            </div>
        </Link>
    );
};

export default MovieCard; 