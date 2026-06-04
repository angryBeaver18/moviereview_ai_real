import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {

  return (
    <footer className="footer">
      <div className="footer-container">
          <p>Movie data provided by TMDB API</p>
          <p>
            © {new Date().getFullYear()}{' '}
            <Link to="/">MovieReview</Link>.
          </p>
      </div>
    </footer>
  );
};

export default Footer; 