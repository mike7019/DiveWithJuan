import React, { useState, useCallback, useEffect } from 'react';
import { FaChevronLeft, FaChevronRight, FaTimes } from 'react-icons/fa';
import './Gallery.css';

/** @param {{ t: Record<string,string>, images: { thumb: string, full: string, alt: string }[] }} props */
const Gallery = ({ t, images }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const imagesPerPage = 8;

  const totalPages = Math.max(1, Math.ceil(images.length / imagesPerPage));
  const startIndex = currentPage * imagesPerPage;
  const endIndex = startIndex + imagesPerPage;
  const currentImages = images.slice(startIndex, endIndex);

  // Preload next page images
  useEffect(() => {
    const nextPageStartIndex = ((currentPage + 1) % totalPages) * imagesPerPage;
    images.slice(nextPageStartIndex, nextPageStartIndex + imagesPerPage).forEach((image) => {
      const img = new Image();
      img.src = image.thumb;
    });
  }, [currentPage, totalPages, images]);

  const goToPrevious = () => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const goToNext = () => {
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  const openLightbox = (index) => {
    setCurrentImageIndex(startIndex + index);
    setLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    document.body.style.overflow = 'auto';
  }, []);

  const goToPreviousImage = useCallback(() => {
    setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  }, [images.length]);

  const goToNextImage = useCallback(() => {
    setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  }, [images.length]);

  // Preload adjacent images for faster transitions
  useEffect(() => {
    if (lightboxOpen && images.length) {
      const preloadImage = (index) => {
        const img = new Image();
        img.src = images[index].full;
      };
      preloadImage(currentImageIndex > 0 ? currentImageIndex - 1 : images.length - 1);
      preloadImage(currentImageIndex < images.length - 1 ? currentImageIndex + 1 : 0);
    }
  }, [lightboxOpen, currentImageIndex, images]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goToPreviousImage();
      if (e.key === 'ArrowRight') goToNextImage();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, closeLightbox, goToPreviousImage, goToNextImage]);

  if (!images.length) return null;

  return (
    <section className="gallery section" id="gallery" aria-labelledby="gallery-title">
      <div className="container">
        <div className="gallery-header">
          <h2 className="section-title" id="gallery-title">{t['gallery.title']}</h2>
          <p className="gallery-subtitle">{t['gallery.subtitle']}</p>
        </div>

        <div className="gallery-grid">
          {currentImages.map((image, index) => (
            <div
              key={startIndex + index}
              className="gallery-item"
              onClick={() => openLightbox(index)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && openLightbox(index)}
              aria-label={image.alt || `Photo ${startIndex + index + 1}`}
            >
              <img src={image.thumb} alt={image.alt} loading="lazy" />
              <div className="gallery-overlay">
                <span>{t['gallery.clickMe']}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="gallery-navigation">
          <button
            className="gallery-nav-btn"
            onClick={goToPrevious}
            aria-label="Previous images"
          >
            <FaChevronLeft />
          </button>
          <span className="gallery-page-info">
            {currentPage + 1} / {totalPages}
          </span>
          <button
            className="gallery-nav-btn"
            onClick={goToNext}
            aria-label="Next images"
          >
            <FaChevronRight />
          </button>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="lightbox-overlay" onClick={closeLightbox}>
          <button className="lightbox-close" onClick={closeLightbox} aria-label="Close">
            <FaTimes />
          </button>

          <button
            className="lightbox-nav lightbox-prev"
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation();
              goToPreviousImage();
            }}
          >
            <FaChevronLeft />
          </button>

          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={images[currentImageIndex].full}
              alt={images[currentImageIndex].alt}
              style={{
                maxWidth: '90vw',
                maxHeight: '90vh',
                objectFit: 'contain',
                display: 'block'
              }}
            />
            <div className="lightbox-counter">
              {currentImageIndex + 1} / {images.length}
            </div>
          </div>

          <button
            className="lightbox-nav lightbox-next"
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation();
              goToNextImage();
            }}
          >
            <FaChevronRight />
          </button>
        </div>
      )}
    </section>
  );
};

export default Gallery;
