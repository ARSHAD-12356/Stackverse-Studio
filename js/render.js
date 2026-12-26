// Builds the page sections (hero -> footer) from content.json. The markup mirrors the
// live 71three.com DOM 1:1 so the original class names and CSS map directly.
import content from '../content.json';
import { arrowIcon, checkIcon, glyphs, illustrations, ribbonArt } from './services-art.js';
import { asset } from './assets.js';

const ARROW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 17L17 7M17 17V7H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// For copy that intentionally carries a <br> (carousel stat labels).
const withBreaks = (s) => esc(s).replace(/&lt;br&gt;/g, '<br>');

const sectionBtn = ({ label, href }) => `
  <div class="tl-section-btn">
    <a href="${esc(href)}">
      <p>${esc(label)}</p>
      <span>${ARROW_SVG}</span>
    </a>
  </div>`;

function hero() {
  const h = content.hero;
  return `
  <section class="motion-trail-hero" id="motion-trail-hero">
    <video class="tl-home-hero-video" id="home-hero-video" autoplay muted loop playsinline disableRemotePlayback
      data-src-desktop="${asset(h.videoLocal.desktop)}" data-src-mobile="${asset(h.videoLocal.mobile)}"></video>
    <canvas id="motion-trail-overlay"></canvas>
    <div class="tl-base-container w-full h-full">
      <div class="relative w-full h-full">
        <div class="motion-trail-hero-content">
          <h1 class="tl-banner-headline anime-text-transition" data-splitting>${esc(h.headline)} <article>${esc(h.headlineAccent)}</article></h1>
          <p class="tl-banner-description">${esc(h.description)}</p>
          <div class="tl-banner-bottom">
            <div class="tl-banner-bottom-left">
              <a class="tl-simple-btn" href="${esc(h.primaryLink.href)}">${esc(h.primaryLink.label)}</a>
              ${sectionBtn(h.cta)}
            </div>
            <div class="tl-banner-bottom-right">
              <p>${esc(h.stat).replace(/^(\d[\d,.]*\+?)/, '<span class="tl-stat-num">$1</span>')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function carousel() {
  const projects = content.carousel3d;
  const text = projects.map((p, i) => `
          <div class="inner-content-3d project-content-${i + 1}"${p.count != null ? ` data-count="${p.count}"` : ''}>
            <div class="carousle-content-top">
              <div class="carousle-intro">
                <h2>${esc(p.title)}</h2>
                <p>${esc(p.intro)}</p>
              </div>${p.count != null ? `
              <div class="carousle-static-info">
                <span class="count-num">0</span>${p.countSuffix ? `<span>${esc(p.countSuffix)}</span>` : ''}
                <p>${withBreaks(p.statLabel)}</p>
              </div>` : ''}
            </div>
            <div class="carousle-content-middle">
              <h3>${esc(p.quote)}</h3>
            </div>
            <div class="carousle-content-bottom">
              <a class="tl-simple-btn" href="${esc(p.link.href)}" target="_blank" rel="noopener">${esc(p.link.label)}</a>
              <div class="tl-project-category">
                ${p.categories.map((c) => `<span>${esc(c)}</span>`).join('')}
              </div>
            </div>
          </div>`).join('');

  const rings = projects.map((p, i) => `
          <div class="carousle-3d-images-wrapper ring-${i + 1}">
            ${p.images.map((src) => {
              const url = asset(src);
              return `<div class="image-anchor"><div class="single-3d-image"><div class="card-face card-front"><img src="${url}" alt=""></div><div class="card-face card-back"><img src="${url}" alt=""></div></div></div>`;
            }).join('\n            ')}
          </div>`).join('');

  return `
  <section class="carousle-3d-outer">
    <div class="carousle-3d">
      <div class="tl-base-container">
        <div class="carousle-3d-wrapper relative">
          <div class="carousel-text-stack">${text}
          </div>
          <div class="carousel-images-stack">${rings}
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

// One Services card; "icon" and "art" are keys into services-art.js.
const serviceCard = (c) => `
              <article class="svc-card svc-card--${c.art}">
                <div class="svc-card__tilt">
                  <div class="svc-glass"></div>
                  <div class="svc-icon">${glyphs[c.icon]}</div>
                  <div class="svc-body">
                    <h3 class="svc-title">${withBreaks(c.title)}</h3>
                    <ul class="svc-list">
                      ${c.items.map((li) => `<li>${checkIcon}<span>${esc(li)}</span></li>`).join('\n                      ')}
                    </ul>
                    <a class="svc-cta" href="${esc(c.link.href)}" aria-label="${esc(c.link.label)}: ${esc(c.title.replace('<br>', ''))}">
                      <span>${esc(c.link.label)}</span><span class="svc-cta__btn">${arrowIcon}</span>
                    </a>
                  </div>
                  ${illustrations[c.art]()}
                </div>
              </article>`;

function combined() {
  const s = content.services;
  const m = content.movingImages;
  const col = (items, cls) => `
          <div class="${cls} moving-col">
            ${items.map((it) => `<div class="moving-img${it.cls ? ' ' + it.cls : ''}"><img src="${asset(it.src)}" alt="" ${it.lazy ? 'loading="lazy"' : 'decoding="async"'}>${it.overlay ? '<div class="img-dark-overlay"></div>' : ''}</div>`).join('\n            ')}
          </div>`;

  return `
  <section class="combind-scroll-animation relative">
    <div class="services-section-outer">
      <div class="services-section">
        <div class="svc">
          ${ribbonArt()}
          <div class="svc-inner">
            <div class="svc-head">
              <p class="svc-label">${esc(s.label)}</p>
              <h2 class="svc-headline">${withBreaks(s.headlineBefore)}<span class="charismatic-effect">${esc(s.headlineAccent)}</span>${esc(s.headlineAfter)}</h2>
            </div>
            <div class="svc-cards">${s.columns.map(serviceCard).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="scroll-card-moving" id="stickyGrid">
      <div class="scroll-img-animation relative">
        <div class="img-scroll-middle-text">
          <h2 class="tl-section-headline-one">${esc(m.middleText.headline)}</h2>
          <p class="tl-banner-description">${esc(m.middleText.description)}</p>
        </div>
        <div class="scroll-images-wrapper">${col(m.columns.left, 'tl-scroll-img-left')}${col(m.columns.middle, 'tl-scroll-img-middle')}${col(m.columns.right, 'tl-scroll-img-right')}
        </div>
        <div class="tl-reveal-text-section">
          <div class="tl-reveal-text-animation">
            <div class="reveal-wrapper-one">
              <h2 class="tl-section-headline-one">${esc(m.reveal.one)}</h2>
            </div>
            <div class="reveal-wrapper-two">
              <h2>${esc(m.reveal.two)}</h2>
            </div>
            <div class="reveal-wrapper-three">
              ${m.reveal.three.map((l) => `<h2 class="tl-section-headline-one"><span>${esc(l.accent)}</span>${esc(l.rest)}</h2>`).join('\n              ')}
            </div>
          </div>
          <div class="trail-img-content">
            ${m.trailImages.map((src) => `<div class="content__img"><div class="content__img-inner" style="background-image: url('${asset(src)}');"></div></div>`).join('\n            ')}
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function goodFit() {
  const g = content.goodFit;
  return `
  <section class="good-fit-cards">
    <div class="tl-base-container">
      <div class="tl-scroll-card-animation">
        <h2 class="tl-section-headline-one">${esc(g.headline)}</h2>
        <div class="tl-scroll-card-inner">
          ${g.cards.map((c) => `
          <div class="tl-single-scroll-card">
            <div class="scroll-card-img"><img src="${asset(c.image)}" alt="${esc(c.alt)}"></div>
            <div class="scroll-card-content"><h3>${esc(c.text)}</h3></div>
          </div>`).join('')}
        </div>
      </div>
    </div>
  </section>`;
}

function faq() {
  const f = content.faq;
  return `
  <section class="tl-home-faq-ask">
    <div class="tl-base-container">
      <div class="tl-faq-wrapper">
        <h2 class="tl-section-headline-two">${esc(f.headline)}</h2>
        <div class="faq-content-inner">
          ${f.items.map((it, i) => `
          <div class="tl-single-faq">
            <div class="tl-faq-question" role="button" tabindex="0" aria-expanded="false" aria-controls="faq-answer-${i}">
              <h3>${esc(it.q)}</h3>
              <div class="faq-expand-icon" aria-hidden="true"></div>
            </div>
            <div class="tl-faq-answer" id="faq-answer-${i}" role="region">
              <p>${esc(it.a)}</p>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>
  </section>`;
}

export function footer() {
  const f = content.footer;
  const insta = `
            <div class="tl-single-footer-social">
              <a href="${esc(f.instagram.href)}" target="_blank" rel="noopener">
                <img src="${asset(f.instagram.icon)}" alt="${esc(f.instagram.alt)}">
              </a>
            </div>`;
  return `
  <footer class="tl-site-footer relative">
    <div class="tl-footer-loading" id="tl-footer-loading"></div>
    <canvas id="tl-footer-canvas"></canvas>
    <div class="tl-footer-wrapper relative">
      <div class="tl-footer-top">
        <div class="tl-footer-top-left">
          <nav class="site-footer-nav">
            <ul>
              ${f.nav.map((n) => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join('\n              ')}
            </ul>
          </nav>
        </div>
        <div class="tl-footer-top-right">
          <div class="footer-contact-info">
            <a href="${esc(f.phone.href)}">${esc(f.phone.label)}</a>
            <a href="${esc(f.email.href)}">${esc(f.email.label)}</a>
          </div>
          <div class="tl-footer-social mobile-visible-social">${insta}
          </div>
        </div>
      </div>
      <div class="tl-footer-middle">
        <h2 class="tl-section-headline-two">${esc(f.headline)}</h2>
        <p class="tl-banner-description">${esc(f.description)}</p>
        ${sectionBtn(f.cta)}
      </div>
      <div class="tl-footer-bottom">
        <div class="tl-footer-bottom-left">
          <p class="tl-copy-right">${esc(f.copyright)}</p>
        </div>
        <div class="tl-footer-bottom-middle">
          <div class="tl-footer-logo">
            <a href="${esc(f.logo.href)}"><img src="${asset(f.logo.src)}" alt="${esc(f.logo.alt)}"></a>
          </div>
        </div>
        <div class="tl-footer-bottom-right">
          <div class="tl-footer-social">${insta}
          </div>
        </div>
      </div>
    </div>
  </footer>`;
}

export function renderSections(target = document.getElementById('page-sections')) {
  target.innerHTML = [hero(), carousel(), combined(), goodFit(), faq(), footer()].join('\n');

  // Hero video source by viewport, as on the live site (mobile <= 768px).
  const v = document.getElementById('home-hero-video');
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  v.src = isMobile ? v.dataset.srcMobile : v.dataset.srcDesktop;
}
