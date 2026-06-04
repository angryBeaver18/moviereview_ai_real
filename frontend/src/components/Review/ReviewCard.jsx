import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { addReviewFeedback, deleteReview } from '../../api/Review';
import './ReviewsList.css';
import RatingDisplay from '../Rating/RatingDisplay';
import { formatDate } from '../../api/utils';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ReviewCard = ({ review, onDelete }) => {
    const [feedback, setFeedback] = useState(null);
    const { user: authUser } = useAuth();
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!review || !review.Rating) {
        return null;
    }

    const { User, title, content, Rating, createdAt, id, helpful_votes, total_votes } = review;
    const { rating: reviewRating } = Rating;

    const isOwnReview = authUser ? (User.id == authUser.id) : false;
    const isAdmin = authUser ? (authUser.role == 'admin') : false;

    const handleFeedback = async (isHelpful) => {
        try {
            if(!isOwnReview){
                setIsSubmitting(true);
                setError(null);
                await addReviewFeedback(id, isHelpful);
                setFeedback(isHelpful);
            }
            else{
                setError('You cant rate your own review')
            }
        } catch (err) {
            setError('Error adding feedback');
            console.error('Feedback error:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Ви впевнені, що хочете видалити цю рецензію?')) {
            return;
        }

        try {
            setIsSubmitting(true);
            setError(null);
            await deleteReview(id);
            if (onDelete) {
                onDelete(id);
            }
        } catch (err) {
            setError('Помилка видалення рецензії');
            console.error('Delete error:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="review-card">
            <div className="review-header">
                <div className="user-info">
                    <span>
                    <Link to={`/profile/${isOwnReview ? "" : User.id }`} >
                    {User.name}
                    </Link></span>
                    <span>{formatDate(createdAt)}</span>
                </div>
                <div className="review-actions-header">
                    {reviewRating && <RatingDisplay rating={reviewRating} />}
                    {(isOwnReview || isAdmin) && (
                        <button 
                            onClick={handleDelete}
                            className="delete-button"
                            disabled={isSubmitting}
                            aria-label="Видалити рецензію"
                        >
                            🗑️
                        </button>
                    )}
                </div>
            </div>
            <h4>{title}</h4>
            <p className="review-content">{content}</p>
            <div className="review-actions">
                <button 
                    onClick={() => handleFeedback(true)}
                    className={`feedback-button ${feedback === true ? 'active' : ''}`}
                    disabled={feedback !== null || isSubmitting}
                    aria-label="Mark as helpful"
                >
                    👍 Helpful {helpful_votes}
                </button>
                <button 
                    onClick={() => handleFeedback(false)}
                    className={`feedback-button ${feedback === false ? 'active' : ''}`}
                    disabled={feedback !== null || isSubmitting}
                    aria-label="Mark as not helpful"
                >
                    👎 Not Helpful {total_votes - helpful_votes}
                </button>
            </div>
            {error && <p className="error-message">{error}</p>}
        </div>
    );
};

ReviewCard.propTypes = {
    review: PropTypes.shape({
        id: PropTypes.number.isRequired,
        User: PropTypes.shape({
            name: PropTypes.string.isRequired
        }).isRequired,
        title: PropTypes.string.isRequired,
        content: PropTypes.string.isRequired,
        Rating: PropTypes.shape({
            rating: PropTypes.number.isRequired
        }).isRequired,
        createdAt: PropTypes.string.isRequired,
        helpful_votes: PropTypes.number.isRequired,
        total_votes: PropTypes.number.isRequired
    }).isRequired,
    isOwnReview: PropTypes.bool,
    onDelete: PropTypes.func
};

ReviewCard.defaultProps = {
    isOwnReview: false,
    onDelete: null
};

export default ReviewCard; 