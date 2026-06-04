import { API_URL, authHeaders, headers } from "./utils";

/**
 * Register a new user in the system
 * @param {UserInfo} credentials - {name: string, email: string, password: string}
 * @returns {Promise<{
*   message: string,
*   token: string,
*   user: UserInfo
* }>}
*/
export const signupUser = async (credentials) => {
    try {
        const response = await fetch(`${API_URL}/users/signup`, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(credentials)
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error signing up user' };
    }
};

/**
 * Authenticate user and get access token
 * @param {UserInfo} credentials - {email: string, password: string}
 * @returns {Promise<{
 *   message: string,
 *   token: string,
 *   user: UserInfo
 * }>}
 */
export const signinUser = async (credentials) => {
    try {
        const response = await fetch(`${API_URL}/users/signin`, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(credentials)
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error signing in user' };
    }
};

/**
 * Get user profile by ID
 * @param {number} userId - User ID to fetch
 * @returns {Promise<UserInfo>}
 */
export const getUserProfile = async (userId) => {
    try {
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(userId)}`, {
            headers: headers
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error fetching user profile' };
    }
};

/**
 * Delete current user account
 * @returns {Promise<{message: string}>} Success message
 */
export const deleteUserAccount = async (userId) => {
    try {
        const response = await fetch(`${API_URL}/users/${userId}`, {
            method: 'DELETE',
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error deleting user account' };
    }
};

/**
 * Delete user by ID (admin only)
 * @param {number} userId - ID of user to delete
 * @returns {Promise<{message: string}>} Success message
 */
export const deleteUserById = async (userId) => {
    try {
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(userId)}`, {
            method: 'DELETE',
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error deleting user' };
    }
};

/**
 * Update user role (admin only)
 * @param {number} userId - ID of user to update
 * @param {string} newRole - New role for user
 * @returns {Promise<{message: string, user: UserInfo}>}
 */
export const updateUserRole = async (userId, newRole) => {
    try {
        const response = await fetch(`${API_URL}/admin/users/${encodeURIComponent(userId)}/role`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({role: newRole})
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error updating user role' };
    }
};

/**
 * Search users by name
 * @param {string} searchedName - Name to search for
 * @returns {Promise<{
 *  page: number,
 *  results: Array<UserInfo>,
 *  total_pages: number,
 *  total_results: number
 * }>}
 */
export const getUserSearch = async (searchedName) => {
    try {
        const queryParams = new URLSearchParams({
            searchQuery: searchedName
        });
        const response = await fetch(`${API_URL}/users/search?${queryParams}`, {
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error searching users' };
    }
};

/**
 * Get paginated list of users with filters
 * @param {string} [searchedName=''] - Name to search for
 * @param {string} [role=''] - Role to filter by
 * @param {string} [page='1'] - Page number
 * @returns {Promise<{
 *  page: number,
 *  results: Array<UserInfo>,
 *  total_pages: number,
 *  total_results: number
 * }>}
 */
export const getAllUsers = async (searchedName='', role='', page='1') => {
    try {
        const queryParams = new URLSearchParams({
            searchQuery: searchedName,
            role: role,
            page: page
        });
        const response = await fetch(`${API_URL}/admin/users?${queryParams}`, {
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error fetching users' };
    }
};

export const updateUserProfile = async (userId, userData) => {
    try {
        const response = await fetch(`${API_URL}/users/${userId}`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify(userData)
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error updating user profile' };
    }
};

export const getUserReviews = async (userId) => {
    try {
        const response = await fetch(`${API_URL}/users/${userId}/reviews`, {
            headers: authHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw data;
        return data;
    } catch (error) {
        throw error.message ? error : { message: 'Error fetching user reviews' };
    }
};
