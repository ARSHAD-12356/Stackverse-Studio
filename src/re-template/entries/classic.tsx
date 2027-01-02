import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../base.css';
import '../app/demo/shared.css';
import { company } from '../config/client';
import ClassicDemoPage from '../app/demo/classic-professional/page';

const style = Object.fromEntries(
  Object.entries(company.colors).map(([key, value]) => [`--${key}`, value]),
) as React.CSSProperties;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="demo" id="top" style={style}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id="white-ink" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.35 -1.2 -0.25 1.65 0" />
          </filter>
        </defs>
      </svg>
      <a href="#about" className="skip">Skip introduction</a>
      <ClassicDemoPage />
    </div>
  </StrictMode>,
);
