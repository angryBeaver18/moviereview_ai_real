import { Sequelize, DataTypes } from 'sequelize';
import mysequelize from '../db/db-connect.js';
import fetch from 'node-fetch';
import ollama from 'ollama';
import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import dotenv from 'dotenv';
import NodeCache from 'node-cache';

import Rating from './rating.js';

dotenv.config();

const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w200';
const CACHE_TTL = 3600; // 1 година
const movieCache = new NodeCache({ stdTTL: CACHE_TTL });

const headers = {
  headers: {
    'accept': 'application/json',
    'Authorization': `Bearer ${process.env.TMDB_API_KEY}`
  }
};

// Adding local rating and formatting images url`s
const formatMovieResponse = async (response) => {
  try {
    // Якщо відповідь пуста або невалідна
    if (!response) {
      return response;
    }

    // Форматування одиночного фільму
    const formatMovie = async (movie) => {
      // Отримуємо статистику рейтингів для фільму
      const stats = await Rating.getRatings({
        movieId: movie.id,
        aggregate: true
      });

          // Отримуємо дані з dataValues
    const { vote_average, vote_count } = stats.dataValues;
      
      return {
        ...movie,
        poster_path: movie.poster_path ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}` : null,
        backdrop_path: movie.backdrop_path ? `${TMDB_IMAGE_BASE_URL}${movie.backdrop_path}` : null,
        local_vote_average: vote_average || 0,
        local_vote_count: vote_count || 0
      };
    };

    // Якщо це масив результатів
    if (response.results) {
      const formattedResults = await Promise.all(response.results.map(formatMovie));
      return {
        ...response,
        results: formattedResults
      };
    }

    // Якщо це одиночний фільм
    return await formatMovie(response);
  } catch (error) {
    console.error('Error formatting movie response:', error);
    return response;
  }
};

// TMDB API requests
const TMDBService = {
  // Отримати рекомендації від ШІ
  getRecommendationsFromAI: async function(movieName) {
    const Movies = z.array(z.string());
    const response = await ollama.generate({
      model: 'llama3.2',
      prompt: "Suggest 3 movies like " + movieName + ". Respond using JSON. Only titles, without description.",
      format: zodToJsonSchema(Movies),
    });
    return Movies.parse(JSON.parse(response.response));
  },

  searchMovies: async function(query) {
    try {
      const response = await fetch(`https://api.themoviedb.org/3/search/movie?query=${query}`, headers);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return formatMovieResponse(data);
    } catch (error) {
      console.error('Error fetching search result from TMDB:', error);
      throw error;
    }
  },

  // Получение деталей фильма
  getMovieDetails: async function(movie_id) {
    try {
      const response = await fetch(`https://api.themoviedb.org/3/movie/${movie_id}`, headers);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return formatMovieResponse(data);
    } catch (error) {
      console.error('Error fetching movie details from TMDB:', error);
      throw error;
    }
  },

  getMovieRecommendations: async function(movie_id) {
    try {
      const response = await fetch(`https://api.themoviedb.org/3/movie/${movie_id}/recommendations`, headers);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return formatMovieResponse(data);
    } catch (error) {
      console.error('Error fetching movie details from TMDB:', error);
      throw error;
    }
  },

  getNowPlayingMovies: async function() {
    try {
      const response = await fetch(`https://api.themoviedb.org/3/movie/now_playing`, headers);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return formatMovieResponse(data);
    } catch (error) {
      console.error('Error fetching now playing from TMDB:', error);
      throw error;
    }
  },

  getPopularMovies: async function() {
    try {
      const response = await fetch(`https://api.themoviedb.org/3/movie/popular`, headers);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return formatMovieResponse(data);
    } catch (error) {
      console.error('Error fetching popular from TMDB:', error);
      throw error;
    }
  },

  getTopRatedMovies: async function() {
    try {
      const response = await fetch(`https://api.themoviedb.org/3/movie/top_rated`, headers);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return formatMovieResponse(data);
    } catch (error) {
      console.error('Error fetching top rated from TMDB:', error);
      throw error;
    }
  },

  getUpcomingMovies: async function() {
    try {
      const response = await fetch(`https://api.themoviedb.org/3/movie/upcoming`, headers);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return formatMovieResponse(data);
    } catch (error) {
      console.error('Error fetching top rated from TMDB:', error);
      throw error;
    }
  },

};

export default TMDBService;
