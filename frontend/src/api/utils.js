export const API_URL = `${window.location.protocol}//${window.location.hostname}:5000/api`

// Базові заголовки для запитів
export const headers = {
    'Content-Type': 'application/json'
};

// Заголовки з авторизацією
export const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
});

// Функція для перевірки чи користувач авторизований
export const isAuthenticated = () => {
    return !!localStorage.getItem('token');
};

// Функція для отримання токену
export const getToken = () => {
    return localStorage.getItem('token');
};

// Функція для збереження токену
export const setToken = (token) => {
    localStorage.setItem('token', token);
};

// Функція для видалення токену
export const removeToken = () => {
    localStorage.removeItem('token');
}; 

export const formatRating = (rating) => {
    return Math.ceil(rating*10)/10;
}

export const formatDate = (date, year=false) => {
    if(year){
        return new Date(date).getFullYear();
    }
    return new Date(date).toLocaleDateString();
}