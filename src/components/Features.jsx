import React from 'react';
import { Icon } from '@iconify/react';
import './Features.css';

const ICONS = ['map:scuba-diving', 'mdi:heart', 'mdi:fish', 'mdi:eye'];

const Features = ({ t, backgroundUrl }) => {
  const features = ICONS.map((icon, i) => ({
    id: i + 1,
    icon,
    title: t[`features.feature${i + 1}.title`],
    description: t[`features.feature${i + 1}.description`]
  }));

  return (
    <section
      className="features section"
      style={backgroundUrl ? { backgroundImage: `url(${backgroundUrl})` } : undefined}
    >
      <div className="container">
        <h2 className="features-main-title">{t['features.mainTitle']}</h2>

        <div className="features-grid">
          {features.map((feature) => (
            <div key={feature.id} className="feature-item">
              <div className="feature-icon">
                <Icon icon={feature.icon} ssr />
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
