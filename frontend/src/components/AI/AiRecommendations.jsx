import React from 'react';
import { Link } from 'react-router-dom';
import './AiRecommendations.css';

const placeholderPoster = 'https://via.placeholder.com/300x450?text=Movie';

const AiRecommendations = ({ title, data, loading, error }) => {
  if (loading) {
    return <div className="ai-loading">AI аналізує фільми та формує рекомендації...</div>;
  }

  if (error) {
    return <div className="ai-error">Не вдалося завантажити AI-рекомендації: {error}</div>;
  }

  const recommendations = data?.recommendations || [];

  if (!recommendations.length) {
    return <div className="ai-empty">AI-рекомендації поки недоступні.</div>;
  }

  return (
    <section className="ai-panel">
      <div className="ai-panel-header">
        <div>
          <h2 className="ai-panel-title">{title}</h2>
          <p className="ai-panel-subtitle">{data?.summary}</p>
          {data?.taste_profile && <p className="ai-panel-subtitle"><strong>Профіль смаків:</strong> {data.taste_profile}</p>}
        </div>
        <span className="ai-badge">{data?.mode === 'ai' ? 'AI ranking' : 'Hybrid fallback'}</span>
      </div>

      <div className="ai-grid">
        {recommendations.map((movie) => (
          <Link to={`/movie/${movie.id}`} className="ai-card" key={movie.id}>
            <img src={movie.poster_path || placeholderPoster} alt={movie.title} />
            <div className="ai-card-body">
              <h3 className="ai-card-title">{movie.title}</h3>
              <span className="ai-score">AI score: {Number(movie.ai_score || 0).toFixed(1)}</span>
              <p className="ai-reason">{movie.ai_reason}</p>
              <div className="ai-tags">
                {(movie.ai_tags || []).map((tag) => (
                  <span className="ai-tag" key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default AiRecommendations;
