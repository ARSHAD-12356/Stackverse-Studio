'use client';

import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { photos, heights, headlines } from '@/config/client';
import { Picture, count } from '@/components/demo/Tools';

const slides = [
  photos.dusk,
  photos.heights,
  photos.pool,
  photos.living,
];

export function LuxuryCover() {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setSlide((prev) => (prev + 1) % slides.length);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [slide]);

  return (
    <section className="lux-cover">
      <div className="lux-scenes" aria-hidden="true">
        {slides.map((photo, i) => (
          <div
            key={photo.src}
            className="lux-scene"
            data-active={i === slide}
            data-zoom={i % 2 === 0 ? 'in' : 'out'}
          >
            <Picture photo={photo} hero={i === 0} />
          </div>
        ))}
      </div>

      <div className="lux-caption">
        <div className="lux-label">{heights.name} &nbsp; · &nbsp; Patna</div>
        <h1>
          {headlines.luxury[0]}
          <br />
          <em>{headlines.luxury[1]}</em>
        </h1>
        <a href="#estates" className="lux-inline">
          Explore the collection <ArrowDown size={16} />
        </a>
      </div>

      <div className="lux-pagination">
        <div className="lux-progress" aria-hidden="true">
          {slides.map((photo, i) => (
            <button
              key={photo.src}
              type="button"
              data-active={i === slide}
              onClick={() => setSlide(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
        <span aria-live="polite">
          {count(slide + 1)} <i /> {count(slides.length)}
        </span>
        <button
          type="button"
          className="round"
          aria-label="Previous image"
          onClick={() => setSlide((slide + slides.length - 1) % slides.length)}
        >
          <ArrowLeft size={18} />
        </button>
        <button
          type="button"
          className="round"
          aria-label="Next image"
          onClick={() => setSlide((slide + 1) % slides.length)}
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
}
