'use client';

import { useEffect, useState } from 'react';
import { photos } from '@/config/client';
import { Picture } from '@/components/demo/Tools';

const heroSlides = [
  photos.heights,
  photos.night,
  photos.living,
  photos.ahana,
  photos.clubhouse,
];

export function ClassicHeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % heroSlides.length);
    }, 2500);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <div className="cl-hero-media" aria-hidden="true">
        {heroSlides.map((slide, i) => (
          <div
            key={slide.src}
            className="cl-hero-slide"
            data-active={i === index}
            data-zoom={i % 2 === 0 ? 'in' : 'out'}
          >
            <Picture photo={slide} hero={i === 0} />
          </div>
        ))}
      </div>
      <div className="cl-hero-dots" role="tablist" aria-label="Hero background slides">
        {heroSlides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Show slide ${i + 1}: ${slide.alt}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </>
  );
}
