import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useParams } from 'react-router-dom';
import ProfileReviewList from '../Review/ProfileReviewList';
import ProfileRatingList from '../Rating/ProfileRatingList';
import { getUserMovieReviews } from '../../api/Review';
import { getUserRatings } from '../../api/Rating';
import { getUserProfile } from '../../api/User';
import { getPersonalAiRecommendations } from '../../api/AI';
import AiRecommendations from '../AI/AiRecommendations';
import './Profile.css';

const UserProfile = () => {
  const { user } = useAuth();
  const { userId } = useParams();
  const [profileUser, setProfileUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [personalAi, setPersonalAi] = useState(null);
  const [personalAiLoading, setPersonalAiLoading] = useState(false);
  const [personalAiError, setPersonalAiError] = useState(null);

  const isOwnProfile = !userId || userId === user?.id;

  const handleDeleteReview = (reviewId) => {
    setReviews(reviews.filter(review => review.id !== reviewId));
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get user data
        if (isOwnProfile) {
          setProfileUser(user);
        } else {
          const userData = await getUserProfile(userId);
          setProfileUser(userData.user);
        }

        // Get user reviews
        const reviewsResponse = await getUserMovieReviews(userId || user.id);
        setReviews(reviewsResponse.results || []);

        // If it's the authenticated user's profile, get their ratings
        if (isOwnProfile) {
          const ratingsResponse = await getUserRatings();
          setRatings(ratingsResponse.results || []);

          setPersonalAiLoading(true);
          getPersonalAiRecommendations()
            .then(setPersonalAi)
            .catch((aiErr) => setPersonalAiError(aiErr.message || 'AI error'))
            .finally(() => setPersonalAiLoading(false));
        }

      } catch (err) {
        setError('Error loading data');
        console.error('Error fetching user data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [userId, user, isOwnProfile]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          {profileUser?.name?.charAt(0).toUpperCase() || '?'}
        </div>
        <h1>{profileUser?.name || 'User'}</h1>
        <p>{profileUser?.email}</p>
      </div>
      
      <div className="profile-stats">
        <div className="stat-card">
          <h3>Reviews</h3>
          <span className="stat-number">{reviews.length}</span>
        </div>
        {isOwnProfile && (
          <div className="stat-card">
            <h3>Ratings</h3>
            <span className="stat-number">{ratings.length}</span>
          </div>
        )}
      </div>

      <div className="profile-content">
        {isOwnProfile && (
          <AiRecommendations
            title="Персональні AI-рекомендації"
            data={personalAi}
            loading={personalAiLoading}
            error={personalAiError}
          />
        )}

        <h2>Reviews</h2>
        <ProfileReviewList 
          reviews={reviews}
          isOwnProfile={isOwnProfile}
          onDeleteReview={handleDeleteReview}
        />

        {isOwnProfile && (
          <>
            <h2>Recent Ratings</h2>
            <ProfileRatingList 
              ratings={ratings}
              maxItems={5}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default UserProfile; 
