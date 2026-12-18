import React from 'react';
import './About.css';

const About = ({ t, photoUrl, instructor }) => {
  return (
    <section className="about section" id="about" aria-labelledby="about-title">
      <div className="container">
        <div className="about-grid">
          {photoUrl && (
            <div className="about-image">
              <img
                src={photoUrl}
                alt={instructor ? `${instructor} - Scuba Diving Instructor in Cozumel, Mexico` : 'Scuba Diving Instructor in Cozumel, Mexico'}
                loading="lazy"
              />
            </div>
          )}

          <div className="about-content">
            {instructor && <h3 className="about-subtitle">{instructor.toUpperCase()}</h3>}
            <h2 className="about-title" id="about-title">{t['about.title']}</h2>

            <div className="about-text">
              <p>{t['about.description']}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
