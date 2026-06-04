import { API_URL, authHeaders } from './utils';

export async function getAiMovieRecommendations(movieId) {
  const response = await fetch(`${API_URL}/ai/movies/${encodeURIComponent(movieId)}/recommendations`, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`AI recommendations request failed: ${response.status}`);
  }

  return response.json();
}

export async function getPersonalAiRecommendations() {
  const response = await fetch(`${API_URL}/ai/me/recommendations`, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error(`Personal AI recommendations request failed: ${response.status}`);
  }

  return response.json();
}
