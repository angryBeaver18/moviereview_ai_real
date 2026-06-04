import { API_URL, authHeaders, headers} from './utils';

/**
 * Create a new review for a movie
 * @param {number} movieId - ID of the movie
 * @param {object} reviewData - {title: string, content: string} Review data
 * @returns {Promise<ReviewInfo>}
 */
export const createReview = async (movieId, reviewData) => {
    try {
        const response = await fetch(`${API_URL}/reviews/movies/${encodeURIComponent(movieId)}/user`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify(reviewData)
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error creating review' };
    }
};

/**
 * Delete current user's review
 * @param {number} reviewId - ID of the review to delete
 * @returns {Promise<{message: string}>} Success message
 */
export const deleteReview = async (reviewId) => {
    try {
        const response = await fetch(`${API_URL}/reviews/${encodeURIComponent(reviewId)}`, {
            method: 'DELETE',
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error deleting review' };
    }
};

/**
 * Delete review by ID (admin only)
 * @param {number} reviewId - ID of the review to delete
 * @returns {Promise<{message: string}>} Success message
 */
export const deleteReviewbyId = async (reviewId) => {
    try {
        const response = await fetch(`${API_URL}/reviews/${encodeURIComponent(reviewId)}`, {
            method: 'DELETE',
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error deleting review' };
    }
};

/**
 * Get current user's review for a specific movie
 * @param {number} movieId - ID of the movie
 * @returns {Promise<ReviewInfo>}
 */
export const getUserMovieReview = async (movieId) => {
    try {
        const response = await fetch(`${API_URL}/reviews/movies/${encodeURIComponent(movieId)}/user`, {
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error fetching user reviews' };
    }
}

/**
 * Get all reviews by a specific user
 * @param {number} userId - ID of the user
 * @returns {Promise<{
 *   page: number,
 *   results: Array<ReviewInfo>,
 *   total_pages: number,
 *   total_results: number
 * }>}
 */
export const getUserMovieReviews = async (userId) => {
    try {
        const response = await fetch(`${API_URL}/reviews/user/${encodeURIComponent(userId)}`, {
            headers: headers
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error fetching user reviews' };
    }
};

/**
 * Get all reviews for a specific movie
 * @param {number} movieId - ID of the movie
 * @param {number} [page=1] - Page number for pagination
 * @param {string} [searchedMovie] - Search query for filtering reviews
 * @returns {Promise<{
 *   page: number,
 *   results: Array<ReviewInfo>,
 *   total_pages: number,
 *   total_results: number
 * }>}
 */
export const getMovieReviews = async (movieId, page = 1, searchedMovie) => {
    try {
        const queryParams = new URLSearchParams();
        if (page) queryParams.append('page', page);
        if (searchedMovie) queryParams.append('searchedMovie', searchedMovie);
        
        const response = await fetch(`${API_URL}/reviews/movies/${encodeURIComponent(movieId)}?${queryParams}`);
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error fetching movie reviews' };
    }
};

/**
 * Add feedback to a review
 * @param {number} reviewId - ID of the review
 * @param {boolean} isHelpful - Whether the review was helpful
 * @returns {Promise<ReviewInfo>}
 */
export const addReviewFeedback = async (reviewId, isHelpful) => {
    try {
        const response = await fetch(`${API_URL}/reviews/${encodeURIComponent(reviewId)}/feedback`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ isHelpful })
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error adding review feedback' };
    }
}; 

