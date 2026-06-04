import { API_URL, authHeaders, headers} from './utils';

/**
 * Get movie rating
 * @param {number} movieId - ID of the movie
 * @returns {Promise<{
 *   movie_id: number,
 *   local_vote_avarage: number,
 *   local_vote_count: number
 * }>}
 */
export const getMovieRating = async (movieId) => {
    try {
        const response = await fetch(`${API_URL}/ratings/movies/${encodeURIComponent(movieId)}`, {
            headers: headers
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error fetching movie rating' };
    }
};

/**
 * Get current user's rating for a specific movie
 * @param {number} movieId - ID of the movie
 * @returns {Promise<RatingInfo>}
 */
export const getUserMovieRating = async (movieId) => {
    try {
        const response = await fetch(`${API_URL}/ratings/movies/${encodeURIComponent(movieId)}/user`, {
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error fetching movie rating' };
    }
};

/**
 * Get all ratings of the current user
 * @param {number} page - Page number for pagination
 * @returns {Promise<{
 *   page: number,
 *   results: Array<RatingInfo>,
 *   total_pages: number,
 *   total_results: number
 * }>}
 */
export const getUserRatings = async (page) => {
    try {
        const queryParams = new URLSearchParams({
            page: page
        });
        const response = await fetch(`${API_URL}/ratings/user?${queryParams}`, {
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error fetching user ratings' };
    }
};

/**
 * Add or update user's rating for a movie
 * @param {number} movieId - ID of the movie
 * @param {number} rating - Rating value (1-10)
 * @returns {Promise<RatingInfo>}
 */
export const addUserMovieRating = async (movieId, rating) => {
    try {
        const response = await fetch(`${API_URL}/ratings/movies/${encodeURIComponent(movieId)}/user`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ rating })
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error adding rating' };
    }
};

/**
 * Delete user's rating for a movie
 * @param {number} ratingId - ID of the rating to delete
 * @returns {Promise<{message: string}>} Success message
 */
export const deleteUserMovieRating = async (ratingId) => {
    try {
        const response = await fetch(`${API_URL}/ratings/${encodeURIComponent(ratingId)}/user`, {
            method: 'DELETE',
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error deleting rating' };
    }
};




