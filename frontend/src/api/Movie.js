import { API_URL } from './utils';

/**
 * Search movies by name
 * @param {string} searchedMovie - Movie name to search for
 * @returns {Promise<{
 *   page: number,
 *   results: Array<ShortMovieDetails>,
 *   total_pages: number,
 *   total_results: number
 * }>}
 */
export async function searchMovie(searchedMovie) {
    try {
        const queryParams = new URLSearchParams({
            searchQuery: searchedMovie
        });
        const response = await fetch(`${API_URL}/movies/search?${queryParams}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error searching movies:', error);
        throw error;
    }
}

/**
 * Get detailed information about a specific movie
 * @param {number} movieId - ID of the movie
 * @returns {Promise<MovieDetails>}
 */
export async function getMovieDetails(movieId) {
    try {
        const response = await fetch(`${API_URL}/movies/${encodeURIComponent(movieId)}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching movie details:', error);
        throw error;
    }
}

/**
 * Get list of movies currently playing in theaters
 * @returns {Promise<{
*   page: number,
*   results: Array<ShortMovieDetails>,
*   total_pages: number,
*   total_results: number
* }>}
 */
export async function getNowPlayingMovies() {
    try {
        const response = await fetch(`${API_URL}/movies/now_playing`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error fetching now playing movies:', error);
        throw error;
    }
}

/**
 * Get list of popular movies
 * @returns {Promise<{
*   page: number,
*   results: Array<ShortMovieDetails>,
*   total_pages: number,
*   total_results: number
* }>}
 */
export async function getPopularMovies() {
    try {
        const response = await fetch(`${API_URL}/movies/popular`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error fetching popular movies:', error);
        throw error;
    }
}

/**
 * Get list of top rated movies
 * @returns {Promise<{
*   page: number,
*   results: Array<ShortMovieDetails>,
*   total_pages: number,
*   total_results: number
* }>}
 */
export async function getTopRatedMovies() {
    try {
        const response = await fetch(`${API_URL}/movies/top_rated`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error fetching top rated movies:', error);
        throw error;
    }
}

/**
 * Get list of upcoming movies
 * @returns {Promise<{
*   page: number,
*   results: Array<ShortMovieDetails>,
*   total_pages: number,
*   total_results: number
* }>}
 */
export async function getUpcomingMovies() {
    try {
        const response = await fetch(`${API_URL}/movies/upcoming`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error fetching upcoming movies:', error);
        throw error;
    }
}


