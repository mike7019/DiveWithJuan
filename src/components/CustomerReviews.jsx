import React from 'react';
import './CustomerReviews.css';

const renderStars = (rating) => {
  return [...Array(5)].map((_, index) => (
    <span key={index} className={index < rating ? 'star filled' : 'star'}>
      ★
    </span>
  ));
};

const CustomerReviews = ({ t, lang, reviews }) => {
  return (
    <section className="customer-reviews section" id="reviews">
      <div className="container">
        <h2 className="section-title">{t['customerReviews.title']}</h2>
        <p className="section-subtitle">{t['customerReviews.subtitle']}</p>

        <div className="reviews-grid">
          {reviews.map((review) => (
            <div key={review.id} className="review-card">
              <div className="review-header">
                <div className="review-author">
                  <div className="author-avatar">
                    {review.name.charAt(0)}
                  </div>
                  <div className="author-info">
                    <h3 className="author-name">{review.name}</h3>
                    <p className="author-country">{review.country}</p>
                  </div>
                </div>
                <div className="review-rating">
                  {renderStars(review.rating)}
                </div>
              </div>
              <p className="review-text">
                {review.text}
              </p>
              {review.date && (
                <p className="review-date">
                  {new Date(review.date).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    timeZone: 'UTC'
                  })}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="leave-review-cta">
          <h3>{t['customerReviews.ctaTitle']}</h3>
          <p>{t['customerReviews.ctaText']}</p>
          <a href="#contact" className="review-btn">
            {t['customerReviews.ctaButton']}
          </a>
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
