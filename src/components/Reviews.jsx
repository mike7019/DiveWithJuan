import React, { useState } from 'react';
import { FaFacebook, FaInstagram } from 'react-icons/fa';
import emailjs from '@emailjs/browser';
import './Reviews.css';

/** Formulario de contacto (EmailJS) e información de contacto. */
const Reviews = ({ t, contact, emailjsConfig }) => {
  const [formData, setFormData] = useState({
    name: '',
    lastName: '',
    email: '',
    phone: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    const templateParams = {
      name: `${formData.name} ${formData.lastName}`,
      email: formData.email,
      phone: formData.phone,
      message: formData.message
    };

    emailjs.send(
      emailjsConfig.service,
      emailjsConfig.template,
      templateParams,
      emailjsConfig.publicKey
    )
    .then(() => {
      setSubmitStatus('success');
      setFormData({
        name: '',
        lastName: '',
        email: '',
        phone: '',
        message: ''
      });
    })
    .catch((error) => {
      console.error('No se pudo enviar el mensaje', error);
      setSubmitStatus('error');
    })
    .finally(() => {
      setIsSubmitting(false);
    });
  };

  return (
    <section className="contact section" id="contact">
      <div className="container">
        <div className="contact-wrapper">
          <div className="contact-info">
            <h2 className="section-title">{t['contact.title']}</h2>

            {contact.name && (
              <div className="info-item">
                <p className="info-text"><strong>{contact.name}</strong></p>
              </div>
            )}

            {contact.location && (
              <div className="info-item">
                <p className="info-text">{contact.location}</p>
              </div>
            )}

            {contact.phone && (
              <div className="info-item">
                <p className="info-text">{contact.phone}</p>
              </div>
            )}

            {contact.email && (
              <div className="info-item">
                <p className="info-text">{contact.email}</p>
              </div>
            )}

            <div className="social-links">
              {contact.facebook && (
                <a href={contact.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <FaFacebook />
                </a>
              )}
              {contact.instagram && (
                <a href={contact.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <FaInstagram />
                </a>
              )}
            </div>
          </div>

          <div className="contact-form-container">
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <input
                    type="text"
                    name="name"
                    placeholder={t['contact.name']}
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="text"
                    name="lastName"
                    placeholder={t['contact.lastName']}
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <input
                    type="email"
                    name="email"
                    placeholder={`${t['contact.email']} *`}
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="tel"
                    name="phone"
                    placeholder={`${t['contact.phone']} *`}
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <textarea
                  name="message"
                  placeholder={t['contact.messagePlaceholder']}
                  value={formData.message}
                  onChange={handleChange}
                  rows="6"
                  required
                ></textarea>
              </div>

              {submitStatus === 'success' && (
                <div className="submit-message success">
                  {t['contact.success']}
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="submit-message error">
                  {t['contact.error']}
                </div>
              )}

              <button type="submit" className="submit-btn" disabled={isSubmitting}>
                {isSubmitting ? t['contact.sending'] : t['contact.send']}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Reviews;
