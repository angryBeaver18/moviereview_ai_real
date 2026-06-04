import { getAiMovieRecommendations, getAiPersonalRecommendations } from '../services/aiRecommendationService.js';

export const getMovieAiRecommendations = async (req, res) => {
  try {
    const { movie_id } = req.params;
    const userId = req.user?.id || null;
    const data = await getAiMovieRecommendations(movie_id, userId);
    res.json(data);
  } catch (error) {
    console.error('AI movie recommendations error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getPersonalAiRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await getAiPersonalRecommendations(userId);
    res.json(data);
  } catch (error) {
    console.error('AI personal recommendations error:', error);
    res.status(500).json({ message: error.message });
  }
};
