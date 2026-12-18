import React from 'react';
import './CourseDetailPage.css';

/** Contenido de la página de detalle de un curso o actividad (se renderiza en el servidor). */
const CourseDetailPage = ({ t, course, medicalFormUrl, bookingUrl }) => {
  return (
    <main className="course-detail-main">
      <div className="course-detail-hero">
        <div className="course-detail-hero-image">
          {course.cover && (
            <img
              src={course.cover}
              alt={course.title}
              style={course.coverFocus != null ? { objectPosition: `center ${course.coverFocus}%` } : undefined}
            />
          )}
        </div>
        <div className="course-detail-hero-content">
          <h1 className="course-detail-title">{course.title}</h1>
          <p className="course-detail-description">{course.description}</p>
        </div>
      </div>

      <div className="course-detail-content">
        <div className="container">
          <div className="course-detail-grid">

            {/* Main Content */}
            <div className="course-detail-main-content">
              {course.detail && (
                <section className="detail-section">
                  <h2>{t['detail.about']}</h2>
                  <p>{course.detail}</p>
                </section>
              )}

              {course.packages.length > 0 && (
                <section className="detail-section packages-section">
                  <h2>{t['detail.packages']}</h2>
                  <div className="packages-grid">
                    {course.packages.map((pkg, index) => (
                      <div key={index} className="package-card">
                        <div className="package-header">
                          <h3>{pkg.name}</h3>
                          <div className="package-price">
                            <span className="price-large">{pkg.price}</span>
                            {pkg.pricePerDive && (
                              <span className="price-per-dive">{pkg.pricePerDive} {t['detail.perDive']}</span>
                            )}
                          </div>
                        </div>
                        <p className="package-description">{pkg.description}</p>
                        {pkg.dives !== '' && pkg.dives != null && (
                          <div className="package-dives">
                            <span className="dives-badge">{pkg.dives} {t['detail.dives']}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {course.highlights.length > 0 && (
                <section className="detail-section">
                  <h2>{t['detail.highlights']}</h2>
                  <ul className="detail-list highlights-list">
                    {course.highlights.map((highlight, index) => (
                      <li key={index}>
                        <span className="list-icon">✓</span>
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {(course.requirements.length > 0 || (course.medicalForm && medicalFormUrl)) && (
                <section className="detail-section">
                  <h2>{t['detail.requirements']}</h2>
                  <ul className="detail-list">
                    {course.requirements.map((req, index) => (
                      <li key={index}>
                        <span className="list-icon">•</span>
                        {req}
                      </li>
                    ))}
                    {course.medicalForm && medicalFormUrl && (
                      <li>
                        <span className="list-icon">•</span>
                        {t['detail.medicalIntro']}{' '}
                        <a
                          href={medicalFormUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#2196F3', textDecoration: 'underline' }}
                        >
                          {t['detail.medicalLink']}
                        </a>
                      </li>
                    )}
                  </ul>
                </section>
              )}

              {course.includes.length > 0 && (
                <section className="detail-section">
                  <h2>{t['detail.includes']}</h2>
                  <ul className="detail-list">
                    {course.includes.map((item, index) => (
                      <li key={index}>
                        <span className="list-icon">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* Sidebar */}
            <aside className="course-detail-sidebar">
              <div className="booking-card">
                {course.price && (
                  <div className="booking-price">
                    <h2>{course.price}</h2>
                    <p>{t['detail.perPerson']}</p>
                  </div>
                )}

                {course.duration && (
                  <div className="booking-info">
                    <h3>{t['detail.duration']}</h3>
                    <p>{course.duration}</p>
                  </div>
                )}

                {bookingUrl && (
                  <a className="booking-btn" href={bookingUrl} target="_blank" rel="noopener noreferrer">
                    {t['detail.bookNow']}
                  </a>
                )}

                <div className="booking-note">
                  <p>{t['detail.note']}</p>
                </div>
              </div>

              <div className="info-card">
                <h3>{t['detail.helpTitle']}</h3>
                <p>{t['detail.helpText']}</p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
};

export default CourseDetailPage;
