import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { createReview } from '../../api/Review';
import './ReviewsList.css';

const ReviewCreate = ({ movieId, onReviewCreated, userRating }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        if (!userRating) {
            setError('Please rate the movie first');
            setIsSubmitting(false);
            return;
        }

        try {
            const newReview = await createReview(movieId, { 
                title, 
                content, 
                rating: userRating.rating 
            });
            setTitle('');
            setContent('');
            if (onReviewCreated) {
                onReviewCreated(newReview);
            }
        } catch (err) {
            setError(err.message || 'Error creating review');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="review-create">
            <h3>Write a Review</h3>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Review title"
                        required
                        maxLength={100}
                    />
                </div>
                <div className="form-group">
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Write your review here..."
                        required
                        minLength={10}
                        maxLength={5000}
                    />
                </div>
                {error && <p className="error-message">{error}</p>}
                <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="submit-button"
                >
                    {isSubmitting ? 'Submitting...' : 'Publish Review'}
                </button>
            </form>
        </div>
    );
};

ReviewCreate.propTypes = {
    movieId: PropTypes.string.isRequired,
    onReviewCreated: PropTypes.func,
    userRating: PropTypes.shape({
        rating: PropTypes.number,
        movie_id: PropTypes.number,
        user_id: PropTypes.number
    })
};

export default ReviewCreate;
