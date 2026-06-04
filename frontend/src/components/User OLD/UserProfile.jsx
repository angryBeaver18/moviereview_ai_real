import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import ProfileReviewList from '../Review/ProfileReviewList';
import ProfileRatingList from '../Rating/ProfileRatingList';
import { getUserMovieReviews } from '../../api/Review';
import { getUserRatings } from '../../api/Rating';
import { getUserProfile, deleteUserAccount, deleteUserById, updateUserRole } from '../../api/User';
import './User.css';

const UserProfile = () => {
  const { user, signout } = useAuth();
  const { userId } = useParams();
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);

  const isOwnProfile = !userId || userId === user?.id;
  const canDeleteAccount = isOwnProfile || user?.role === 'admin';
  const canManageRole = user?.role === 'admin' && !isOwnProfile;

  const handleDeleteReview = useCallback((reviewId) => {
    setReviews(prevReviews => prevReviews.filter(review => review.id !== reviewId));
  }, []);

  const handleDeleteAccount = useCallback(async () => {
    try {
      setIsDeleting(true);
      setError(null);
      
      await deleteUserById(userId || user.id);
      
      if (isOwnProfile) {
        await signout();
        navigate('/');
      } else {
        navigate(-1);
      }
    } catch (err) {
      setError('Помилка видалення акаунта');
      console.error('Error deleting account:', err);
    } finally {
      setIsDeleting(false);
    }
  }, [userId, user?.id, isOwnProfile, signout, navigate]);

  const handleRoleChange = useCallback(async () => {
    if (!canManageRole) return;

    try {
      setIsUpdatingRole(true);
      setError(null);
      
      const newRole = profileUser.role === 'admin' ? 'user' : 'admin';
      await updateUserRole(userId, newRole);
      
      // Оновлюємо дані користувача
      setProfileUser(prev => ({
        ...prev,
        role: newRole
      }));
    } catch (err) {
      setError('Помилка зміни ролі користувача');
      console.error('Error updating user role:', err);
    } finally {
      setIsUpdatingRole(false);
    }
  }, [userId, profileUser, canManageRole]);

  const fetchUserData = useCallback(async () => {
    if (!user && !userId) return;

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
      }

    } catch (err) {
      setError('Error loading data');
      console.error('Error fetching user data:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, user, isOwnProfile]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (!profileUser) {
    return <div className="error">Користувача не знайдено</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          {profileUser?.name?.charAt(0).toUpperCase() || '?'}
        </div>
        <h1>{profileUser?.name || 'User'}</h1>
        <p>{profileUser?.email}</p>
        <p className="user-role">Роль: {profileUser?.role === 'admin' ? 'Адміністратор' : 'Користувач'}</p>
        
        <div className="profile-actions">
          {canManageRole && (
            <button 
              className="role-button"
              onClick={handleRoleChange}
              disabled={isUpdatingRole}
            >
              {isUpdatingRole 
                ? 'Оновлення...' 
                : profileUser?.role === 'admin' 
                  ? 'Забрати права адміна' 
                  : 'Надати права адміна'}
            </button>
          )}
          
          {canDeleteAccount && (
            <button 
              className="delete-account-button"
              onClick={handleDeleteAccount}
              disabled={isDeleting}
            >
              {isDeleting ? 'Видалення...' : 'Видалити акаунт'}
            </button>
          )}
        </div>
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