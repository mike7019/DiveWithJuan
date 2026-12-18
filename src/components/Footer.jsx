import React from 'react';
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import './Footer.css';

const Footer = ({ t, facebook, instagram, whatsappUrl }) => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-column">
            <h3>{t['footer.menuTitle']}</h3>
            <ul>
              <li><a href="#search">{t['footer.search']}</a></li>
              <li><a href="#contact">{t['footer.contact']}</a></li>
              <li><a href="#reviews">{t['footer.reviews']}</a></li>
            </ul>
          </div>

          <div className="footer-column">
            <h3>{t['footer.policiesTitle']}</h3>
            <ul>
              <li><a href="#privacy">{t['footer.privacy']}</a></li>
              <li><a href="#terms">{t['footer.terms']}</a></li>
              <li><a href="#cancellation">{t['footer.cancellation']}</a></li>
              <li><a href="#contact-info">{t['footer.contactInfo']}</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-social">
          {facebook && (
            <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <FaFacebook />
            </a>
          )}
          {instagram && (
            <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <FaInstagram />
            </a>
          )}
          {whatsappUrl && (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <FaWhatsapp />
            </a>
          )}
        </div>

        <div className="footer-bottom">
          <p>{t['footer.copyright']}</p>
          <p>
            Developed By:{' '}
            <a
              href="https://wa.me/573043261092?text=Hola%2C%20estoy%20interesado%20en%20obtener%20informaci%C3%B3n%20acerca%20de%20los%20desarrollos%20web.%20%C2%BFPodr%C3%ADas%20proporcionarme%20m%C3%A1s%20detalles%3F"
              target="_blank"
              rel="noopener noreferrer"
              className="developer-link"
            >
              Michael Garzón +57 304 326 1092
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
