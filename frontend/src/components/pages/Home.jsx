import React, { useState, useEffect } from 'react';
import './Home.css';
import MovieList from '../Movie/MovieList';
import { getTopRatedMovies, getPopularMovies, getNowPlayingMovies, getUpcomingMovies } from '../../api/Movie';

const Home = () => {
    const [topRated, setTopRated] = useState([]);
    const [popular, setPopular] = useState([]);
    const [nowPlaying, setNowPlaying] = useState([]);
    const [upcoming, setUpcoming] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                setLoading(true);
                const [topRatedData, popularData, nowPlayingData, upcomingData] = await Promise.all([
                    getTopRatedMovies(),
                    getPopularMovies(),
                    getNowPlayingMovies(),
                    getUpcomingMovies()
                ]);

                setTopRated(topRatedData || []);
                setPopular(popularData || []);
                setNowPlaying(nowPlayingData || []);
                setUpcoming(upcomingData || []);
                setError(null);
            } catch (err) {
                setError('Failed to fetch movies. Please try again later.');
                console.error('Error fetching movies:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchMovies();
    }, []);

    if (loading) {
        return (
            <div className="home">
                <div className="loading">Loading...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="home">
                <div className="error">{error}</div>
            </div>
        );
    }

    return (
        <div className="home">
            <section className="movie-lists">
                <MovieList 
                    title="Now Playing" 
                    movies={nowPlaying} 
                />
                <MovieList 
                    title="Upcoming Movies" 
                    movies={upcoming} 
                />
                <MovieList 
                    title="Popular Movies" 
                    movies={popular} 
                />
                <MovieList 
                    title="Top Rated Movies" 
                    movies={topRated} 
                />
            </section>
        </div>
    );
};

export default Home; 