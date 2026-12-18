import React from 'react';
import './WhyCozumel.css';

const WhyCozumel = ({ t, backgroundUrl }) => {
  return (
    <section
      className="why-cozumel"
      style={backgroundUrl ? { backgroundImage: `url(${backgroundUrl})` } : undefined}
    >
      <div className="why-cozumel-container">
        <h2 className="why-cozumel-title">{t['whyCozumel.title']}</h2>
        <p className="why-cozumel-text">
          {t['whyCozumel.description']}
        </p>
      </div>
    </section>
  );
};

export default WhyCozumel;
