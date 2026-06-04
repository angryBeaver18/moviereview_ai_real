import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import './Search.css';
import MoviesGrid from '../Movie/MoviesGrid';
import { searchMovie } from '../../api/Movie';

const Search = () => {
  const [searchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const query = searchParams.get('query');
    if (query) {
      handleSearch(query);
    }
  }, [searchParams]);

  const handleSearch = async (query) => {
    setLoading(true);
    try {
      const results = await searchMovie(query);
      setMovies(results);
    } catch (error) {
      console.error('Ошибка при поиске фильмов:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      {loading && <div className="loading">Загрузка...</div>}

      <MoviesGrid movies={movies} />
    </div>
  );
};

export default Search; 