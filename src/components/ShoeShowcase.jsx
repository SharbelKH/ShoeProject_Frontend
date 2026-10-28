import { useEffect, useState } from 'react';
import shoes from '../data/shoes';

// Feature every shoe, using a fixed mix of the available color variants.
const slides = shoes.map((shoe, index) => ({
  ...shoe,
  variant: shoe.variants[index % shoe.variants.length],
}));
const slideDuration = 4000;

export default function ShoeShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const updateVisibility = () => setIsVisible(!document.hidden);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, slideDuration);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isVisible]);

  function showSlide(index) {
    setActiveIndex((index + slides.length) % slides.length);
  }

  return (
    <div className="hero-art shoe-showcase" role="region" aria-roledescription="carousel" aria-label="Shoe collection showcase"
      style={{ '--showcase-background': slides[activeIndex].variant.background }}>
      <span className="hero-orbit" aria-hidden="true" />
      <div className="showcase-slides" aria-live="off">
        {slides.map((shoe, index) => (
          <div key={shoe.id} className={`showcase-slide ${index === activeIndex ? 'is-active' : ''}`}
            role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`}
            aria-hidden={index !== activeIndex}>
            <span className="hero-word" aria-hidden="true">{shoe.name.split(' ').at(-1).toUpperCase()}</span>
            <img src={shoe.variant.image} alt={`${shoe.variant.color} ${shoe.name} by ${shoe.brand}`}
              width="480" height="300" fetchPriority={index === 0 ? 'high' : 'low'} />
            <span className="hero-caption">{shoe.brand} / {shoe.name} / {shoe.variant.color}</span>
            <span className="hero-edition" aria-hidden="true">{shoe.category.toUpperCase()} — {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
          </div>
        ))}
      </div>
      <button className="showcase-arrow showcase-previous" type="button" aria-label="Previous shoe" onClick={() => showSlide(activeIndex - 1)}>
        <svg width="14" height="18" viewBox="0 0 16 20" fill="currentColor" aria-hidden="true"><path d="M13 2 3 10l10 8z" /></svg>
      </button>
      <button className="showcase-arrow showcase-next" type="button" aria-label="Next shoe" onClick={() => showSlide(activeIndex + 1)}>
        <svg width="14" height="18" viewBox="0 0 16 20" fill="currentColor" aria-hidden="true"><path d="m3 2 10 8-10 8z" /></svg>
      </button>
      <div className="showcase-controls" role="group" aria-label="Slideshow controls">
        <div className="showcase-indicators">
          {slides.map((shoe, index) => (
            <button key={shoe.id} className={`showcase-dot ${index === activeIndex ? 'is-active' : ''}`} type="button"
              aria-label={`Show ${shoe.name} in ${shoe.variant.color}`} aria-pressed={index === activeIndex}
              onClick={() => showSlide(index)} />
          ))}
        </div>
      </div>
    </div>
  );
}
