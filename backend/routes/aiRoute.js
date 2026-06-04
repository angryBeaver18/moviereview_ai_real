import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { getMovieAiRecommendations, getPersonalAiRecommendations } from '../controllers/aiController.js';

const router = express.Router();

router.get('/movies/:movie_id/recommendations', getMovieAiRecommendations);
router.get('/me/recommendations', authMiddleware, getPersonalAiRecommendations);

export default router;
