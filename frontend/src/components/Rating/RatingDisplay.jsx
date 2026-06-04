import React from 'react';
import PropTypes from 'prop-types';
import './RatingDisplay.css';
import { formatRating } from '../../api/utils';

const RatingDisplay = ({ rating, votesCount, title }) => {
    return (
        <span className="rating-display">
            {title && <span className="rating-title">{title}: </span>}
            <span className="static-star" aria-hidden="true">★</span>
            <span className="rating-value">
                {rating ? `${formatRating(rating)}/10` : 'Not Rated'}
            </span>
            {votesCount > 0 && (
                <span className="votes-value">({votesCount})</span>
            )}
        </span>
    );
};

RatingDisplay.propTypes = {
    rating: PropTypes.number,
    votesCount: PropTypes.number,
    title: PropTypes.string
};

RatingDisplay.defaultProps = {
    rating: 0,
    votesCount: 0,
    title: ''
};

export default RatingDisplay;
