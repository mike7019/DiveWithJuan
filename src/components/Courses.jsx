import React, { useState } from 'react';
import './Courses.css';

/**
 * @param {{ t: Record<string,string>, courses: {
 *   id: string, slug: string, title: string, summary: string, description: string,
 *   button: string, image: string|null, imageFocus: number|null, href: string }[] }} props
 */
const Courses = ({ t, courses }) => {
  const [flippedCards, setFlippedCards] = useState({});

  const toggleFlip = (id) => {
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleMoreInfo = (e, href) => {
    e.stopPropagation();
    window.location.href = href;
  };

  return (
    <section className="courses section" id="courses" aria-labelledby="courses-title">
      <div className="container">
        <div className="courses-header">
          <h2 className="section-title" id="courses-title">
            {t['courses.title']}
          </h2>
          <p className="courses-subtitle">{t['courses.subtitle']}</p>
        </div>

        <div className="courses-grid">
          {courses.map((course) => (
            <div
              key={course.id}
              className={`course-card-container ${flippedCards[course.id] ? 'flipped' : ''}`}
              onClick={() => toggleFlip(course.id)}
            >
              <div className="course-card-inner">
                {/* Front of card */}
                <div className="course-card-front">
                  <div className="course-image">
                    {course.image && (
                      <img
                        src={course.image}
                        alt={course.title}
                        loading="lazy"
                        style={course.imageFocus != null ? { objectPosition: `center ${course.imageFocus}%` } : undefined}
                      />
                    )}
                  </div>
                  <div className="course-content">
                    <h3 className="course-title">{course.title}</h3>
                    <p className="course-brief">{course.summary}</p>
                    <button className="flip-hint-btn">
                      {course.button}
                    </button>
                  </div>
                </div>

                {/* Back of card */}
                <div className="course-card-back">
                  <div className="course-back-content">
                    <h3 className="course-title">{course.title}</h3>
                    <p className="course-brief">{course.description}</p>
                    <a
                      className="course-info-btn"
                      href={course.href}
                      onClick={(e) => handleMoreInfo(e, course.href)}
                    >
                      <span>{t['courses.moreInfo']}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Courses;
