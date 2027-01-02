import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../base.css';
import '../studio-fonts.css';
import '../app/(studio)/studio.css';
import { Header, Footer } from '../components/studio/Chrome';
import { Cover, Collection } from '../components/studio/Collection';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="studio" id="home">
      <a className="skip" href="#content">Skip to content</a>
      <Header />
      <main id="content">
        <Cover />
        <Collection />
      </main>
      <Footer />
    </div>
  </StrictMode>,
);
