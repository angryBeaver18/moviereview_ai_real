import React from 'react';
import MovieCard from './MovieCard';
import './MoviesGrid.css';

const MoviesGrid = ({ movies }) => {
  if (!movies || movies.length === 0) {
    return <div className="no-movies">Sorry! No movies found</div>;
  }

  return (
    <div className="movies-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
};

export default MoviesGrid; 