import React, { useState, useRef, useEffect } from 'react';
import { MdLanguage } from 'react-icons/md';
import './LanguageSelector.css';

const languages = [
  { code: 'en', name: 'English', flag: 'en' },
  { code: 'es', name: 'Español', flag: 'es' }
];

/** @param {{ lang: string, urls: Record<string,string> }} props */
const LanguageSelector = ({ lang, urls }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentLanguage = languages.find(l => l.code === lang);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLanguageChange = (code) => {
    setIsOpen(false);
    if (code !== lang && urls?.[code]) {
      window.location.href = urls[code] + window.location.hash;
    }
  };

  return (
    <div className="language-selector" ref={dropdownRef}>
      <button
        className="language-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select Language"
      >
        <MdLanguage className="language-icon" />
        <span className="current-language">{currentLanguage?.flag}</span>
      </button>

      {isOpen && (
        <div className="language-dropdown">
          {languages.map((l) => (
            <button
              key={l.code}
              className={`language-option ${lang === l.code ? 'active' : ''}`}
              onClick={() => handleLanguageChange(l.code)}
            >
              <span className="flag">{l.flag}</span>
              <span className="language-name">{l.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
