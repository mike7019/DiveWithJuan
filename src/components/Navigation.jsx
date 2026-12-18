import React, { useState, useEffect } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';
import LanguageSelector from './LanguageSelector';
import './Navigation.css';

/**
 * @param {{
 *   t: Record<string,string>, lang: string, isHome: boolean, homeHref: string, faqsHref: string,
 *   siteName: string, logo: string, logoLight?: string|null, showName?: boolean, langUrls: Record<string,string>,
 *   categories: { slug: string, name: string, products: { slug: string, menu: string, href: string }[] }[]
 * }} props
 */
const Navigation = ({ t, lang, isHome, homeHref, faqsHref, siteName, logo, logoLight, showName = true, langUrls, categories }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const isIOSDevice = /iPad|iPhone|iPod/.test(userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice);
  }, []);

  useEffect(() => {
    if (!isIOS || !menuOpen) {
      return;
    }

    const scrollY = window.scrollY;
    const originalStyle = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      overflow: document.body.style.overflow
    };

    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.position = originalStyle.position;
      document.body.style.top = originalStyle.top;
      document.body.style.width = originalStyle.width;
      document.body.style.overflow = originalStyle.overflow;
      window.scrollTo(0, scrollY);
    };
  }, [menuOpen, isIOS]);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  const toggleServices = (e) => {
    e.preventDefault();
    setServicesOpen(!servicesOpen);
  };

  // En la página de inicio los enlaces son anclas; en las demás, vuelven al inicio.
  const anchor = (id) => (isHome ? `#${id}` : `${homeHref}#${id}`);

  return (
    <nav className={`navigation ${isScrolled ? 'scrolled' : ''} ${isIOS ? 'is-ios' : ''}`}>
      <div className="container nav-container">
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          <FaBars />
        </button>

        <div className="logo">
          <a href={homeHref}>
            <img
              src={logoLight && !isScrolled ? logoLight : logo}
              alt={showName ? `${siteName} Logo` : siteName}
              className={`logo-image${showName ? '' : ' logo-image--wide'}`}
            />
            {showName && <span>{siteName}</span>}
          </a>
        </div>

        <ul className={`nav-links ${menuOpen ? 'active' : ''}`}>
          <button className="menu-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <FaTimes />
          </button>
          <li><a href={isHome ? '#home' : homeHref} onClick={handleLinkClick}>{t['nav.home']}</a></li>
          <li className="dropdown" onMouseEnter={() => window.innerWidth > 968 && setServicesOpen(true)} onMouseLeave={() => window.innerWidth > 968 && setServicesOpen(false)}>
            <a href={anchor('courses')} onClick={toggleServices} className="dropdown-toggle">
              {t['nav.services']}
              <span className={`arrow ${servicesOpen ? 'up' : 'down'}`}></span>
            </a>
            <ul className={`dropdown-menu ${servicesOpen ? 'show' : ''}`}>
              {categories.filter((cat) => cat.products.length > 0).map((cat) => (
                <li className="dropdown-submenu" key={cat.slug}>
                  <span className="submenu-title">{cat.name}</span>
                  <ul className="submenu-items">
                    {cat.products.map((p) => (
                      <li key={p.slug}><a href={p.href} onClick={handleLinkClick}>{p.menu}</a></li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </li>
          <li><a href={anchor('reviews')} onClick={handleLinkClick}>{t['nav.reviews']}</a></li>
          <li><a href={anchor('contact')} onClick={handleLinkClick}>{t['nav.contact']}</a></li>
          <li><a href={faqsHref} onClick={handleLinkClick}>{t['nav.faqs']}</a></li>
        </ul>

        <div className="nav-secondary">
          <LanguageSelector lang={lang} urls={langUrls} />
        </div>
      </div>

      {/* Overlay to close menu when clicking outside */}
      {menuOpen && (
        <div
          className="menu-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </nav>
  );
};

export default Navigation;
