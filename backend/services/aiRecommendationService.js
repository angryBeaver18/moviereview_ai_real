import TMDBService from '../models/movie.js';
import Rating from '../models/rating.js';
import Review from '../models/review.js';
import { generateJsonWithAI } from './aiProvider.js';

const MAX_CANDIDATES = 12;

function normalizeMovie(movie) {
  return {
    id: movie.id,
    title: movie.title,
    overview: movie.overview,
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average,
    vote_count: movie.vote_count,
    local_vote_average: movie.local_vote_average || 0,
    local_vote_count: movie.local_vote_count || 0,
    genre_ids: movie.genre_ids || [],
  };
}

function getMovieScore(movie, userProfile = null) {
  const tmdb = Number(movie.vote_average || 0);
  const votes = Number(movie.vote_count || 0);
  const local = Number(movie.local_vote_average || 0);
  const popularityBonus = Math.min(votes / 25000, 1.2);
  const localBonus = local > 0 ? local * 0.15 : 0;

  let tasteBonus = 0;
  if (userProfile?.likedMovieIds?.has(movie.id)) tasteBonus += 1;

  return Number((tmdb * 0.75 + popularityBonus + localBonus + tasteBonus).toFixed(2));
}

function fallbackExplanation(movie, sourceMovie = null, userProfile = null) {
  if (userProfile) {
    return `Фільм підібрано на основі ваших оцінок і рецензій. Він має високий рейтинг TMDB ${movie.vote_average?.toFixed?.(1) || movie.vote_average || '—'} та відповідає загальному профілю ваших вподобань.`;
  }

  return `Фільм рекомендовано як схожий до «${sourceMovie?.title || 'обраного фільму'}» на основі рекомендацій TMDB, рейтингу, популярності та тематичної близькості.`;
}

function buildFallbackRecommendations(candidates, sourceMovie = null, userProfile = null, limit = 6) {
  return candidates
    .filter(Boolean)
    .map((movie) => ({
      ...normalizeMovie(movie),
      ai_score: getMovieScore(movie, userProfile),
      ai_reason: fallbackExplanation(movie, sourceMovie, userProfile),
      ai_tags: userProfile ? ['персонально', 'за вподобаннями', 'AI fallback'] : ['схожий фільм', 'TMDB', 'AI fallback'],
    }))
    .sort((a, b) => b.ai_score - a.ai_score)
    .slice(0, limit);
}

function applyAiRanking(candidates, aiJson, sourceMovie = null, userProfile = null, limit = 6) {
  const byId = new Map(candidates.map((movie) => [Number(movie.id), movie]));
  const rawItems = Array.isArray(aiJson?.recommendations) ? aiJson.recommendations : [];
  const result = [];

  for (const item of rawItems) {
    const id = Number(item.movie_id || item.id);
    if (!byId.has(id)) continue;
    const movie = byId.get(id);
    result.push({
      ...normalizeMovie(movie),
      ai_score: Number(item.score || getMovieScore(movie, userProfile)),
      ai_reason: String(item.reason || fallbackExplanation(movie, sourceMovie, userProfile)).slice(0, 500),
      ai_tags: Array.isArray(item.tags) ? item.tags.slice(0, 4) : [],
    });
  }

  const used = new Set(result.map((movie) => movie.id));
  const rest = buildFallbackRecommendations(
    candidates.filter((movie) => !used.has(movie.id)),
    sourceMovie,
    userProfile,
    limit
  );

  return [...result, ...rest]
    .sort((a, b) => b.ai_score - a.ai_score)
    .slice(0, limit);
}

async function getMovieCandidates(movieId) {
  const [movie, tmdbRecommendations] = await Promise.all([
    TMDBService.getMovieDetails(movieId),
    TMDBService.getMovieRecommendations(movieId),
  ]);

  const candidates = (tmdbRecommendations?.results || [])
    .filter((item) => Number(item.id) !== Number(movieId))
    .slice(0, MAX_CANDIDATES);

  return { movie, candidates };
}

export async function getAiMovieRecommendations(movieId, userId = null) {
  const { movie, candidates } = await getMovieCandidates(movieId);

  if (!candidates.length) {
    return {
      mode: 'empty',
      source: 'tmdb',
      movie,
      recommendations: [],
      summary: 'TMDB не повернув кандидатів для рекомендацій.',
    };
  }

  const prompt = `
Потрібно обрати найкращі рекомендації до фільму.
Базовий фільм:
${JSON.stringify({ id: movie.id, title: movie.title, overview: movie.overview, genres: movie.genres, vote_average: movie.vote_average }, null, 2)}

Кандидати TMDB:
${JSON.stringify(candidates.map((m) => ({ id: m.id, title: m.title, overview: m.overview, vote_average: m.vote_average, vote_count: m.vote_count })), null, 2)}

Поверни тільки JSON такого формату:
{
  "summary": "коротке пояснення українською",
  "recommendations": [
    {"movie_id": 123, "score": 9.1, "reason": "чому саме цей фільм", "tags": ["жанр", "атмосфера"]}
  ]
}
Score від 1 до 10. Обери 6 фільмів.
`;

  try {
    const aiJson = await generateJsonWithAI(prompt);
    return {
      mode: 'ai',
      source: process.env.AI_PROVIDER || 'ai',
      movie,
      summary: aiJson?.summary || `AI проаналізував рекомендації TMDB до фільму «${movie.title}».`,
      recommendations: applyAiRanking(candidates, aiJson, movie, null, 6),
    };
  } catch (error) {
    return {
      mode: 'fallback',
      source: 'tmdb-scoring',
      movie,
      summary: `AI API недоступний, тому система використала гібридне ранжування TMDB за рейтингом, популярністю та локальними оцінками. Причина: ${error.message}`,
      recommendations: buildFallbackRecommendations(candidates, movie, null, 6),
    };
  }
}

async function getUserProfile(userId) {
  const [ratings, reviews] = await Promise.all([
    Rating.getRatings({ userId, limit: 50, sortBy: 'created_at', sortOrder: 'DESC' }),
    Review.getReviews({ userId, limit: 50, sortBy: 'created_at', sortOrder: 'DESC' }),
  ]);

  const likedRatings = (ratings?.results || [])
    .filter((r) => Number(r.rating || r.dataValues?.rating || 0) >= 7)
    .slice(0, 8);

  const allRatings = ratings?.results || [];
  const userReviews = reviews?.results || [];

  return {
    ratings: allRatings.map((r) => ({ movie_id: Number(r.movie_id || r.dataValues?.movie_id), rating: Number(r.rating || r.dataValues?.rating) })),
    reviews: userReviews.map((r) => ({ movie_id: Number(r.movie_id || r.dataValues?.movie_id), title: r.title || r.dataValues?.title, content: r.content || r.dataValues?.content })),
    likedMovieIds: new Set(likedRatings.map((r) => Number(r.movie_id || r.dataValues?.movie_id))),
    seedMovieIds: likedRatings.map((r) => Number(r.movie_id || r.dataValues?.movie_id)).filter(Boolean),
  };
}

export async function getAiPersonalRecommendations(userId) {
  const userProfile = await getUserProfile(userId);

  if (!userProfile.seedMovieIds.length) {
    const popular = await TMDBService.getPopularMovies();
    return {
      mode: 'cold-start',
      source: 'tmdb-popular',
      summary: 'У користувача ще недостатньо оцінок. Показано якісні популярні фільми як стартові рекомендації.',
      taste_profile: 'Профіль вподобань ще формується. Додайте 3–5 оцінок або рецензій для точнішої персоналізації.',
      recommendations: buildFallbackRecommendations((popular?.results || []).slice(0, MAX_CANDIDATES), null, userProfile, 6),
    };
  }

  const recommendationResponses = await Promise.all(
    userProfile.seedMovieIds.slice(0, 5).map(async (movieId) => {
      try {
        const response = await TMDBService.getMovieRecommendations(movieId);
        return response?.results || [];
      } catch (_) {
        return [];
      }
    })
  );

  const seen = new Set(userProfile.ratings.map((r) => Number(r.movie_id)));
  const unique = new Map();
  recommendationResponses.flat().forEach((movie) => {
    if (movie?.id && !seen.has(Number(movie.id))) unique.set(Number(movie.id), movie);
  });

  const candidates = [...unique.values()].slice(0, MAX_CANDIDATES);

  if (!candidates.length) {
    const popular = await TMDBService.getPopularMovies();
    candidates.push(...(popular?.results || []).filter((m) => !seen.has(Number(m.id))).slice(0, MAX_CANDIDATES));
  }

  const prompt = `
Сформуй персональні рекомендації фільмів для користувача.
Профіль користувача:
${JSON.stringify({ ratings: userProfile.ratings, reviews: userProfile.reviews }, null, 2)}

Кандидати:
${JSON.stringify(candidates.map((m) => ({ id: m.id, title: m.title, overview: m.overview, vote_average: m.vote_average, vote_count: m.vote_count })), null, 2)}

Поверни тільки JSON:
{
  "taste_profile": "короткий опис смаків користувача українською",
  "summary": "що саме враховано",
  "recommendations": [
    {"movie_id": 123, "score": 9.1, "reason": "персональне пояснення", "tags": ["персонально", "жанр"]}
  ]
}
Обери 6 фільмів. Не рекомендуй фільми, які користувач уже оцінював.
`;

  try {
    const aiJson = await generateJsonWithAI(prompt);
    return {
      mode: 'ai',
      source: process.env.AI_PROVIDER || 'ai',
      summary: aiJson?.summary || 'AI проаналізував оцінки та рецензії користувача.',
      taste_profile: aiJson?.taste_profile || 'Профіль сформовано на основі високих оцінок і текстів рецензій.',
      recommendations: applyAiRanking(candidates, aiJson, null, userProfile, 6),
    };
  } catch (error) {
    return {
      mode: 'fallback',
      source: 'personal-tmdb-scoring',
      summary: `AI API недоступний, тому використано персональне ранжування за оціненими фільмами користувача та TMDB-рекомендаціями. Причина: ${error.message}`,
      taste_profile: 'Профіль побудовано на основі фільмів, які користувач оцінив на 7 і вище.',
      recommendations: buildFallbackRecommendations(candidates, null, userProfile, 6),
    };
  }
}
