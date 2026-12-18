import React from 'react';
import { FaChevronDown } from 'react-icons/fa';
import './Hero.css';

/** Se renderiza en el servidor; el botón de scroll se activa con un script en la página. */
const Hero = ({ t, videoUrl, imageUrl }) => {
  return (
    <section className="hero" id="home" aria-label="Welcome">
      <div
        className="video-background"
        aria-hidden="true"
        style={imageUrl ? { backgroundImage: `url(${imageUrl})` } : undefined}
      >
        {videoUrl && (
          <video
            autoPlay
            loop
            muted
            playsInline
            aria-label="Background video of diving in Cozumel"
            poster={imageUrl ?? undefined}
          >
            <source src={videoUrl} type="video/mp4" />
          </video>
        )}
      </div>
      <div className="hero-content">
        <h1 className="hero-title">
          {t['hero.title']}
        </h1>
        <p className="hero-subtitle">{t['hero.subtitle']}</p>
        <a href="#courses" className="btn-primary">{t['hero.cta']}</a>
      </div>

      <button className="scroll-indicator" data-scroll-next aria-label="Scroll to next section">
        <FaChevronDown aria-hidden="true" />
      </button>
    </section>
  );
};

export default Hero;
