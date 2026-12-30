// Sections below the static hero and the shared footer.
import content from '../content.json';
import { features } from '../site-features.js';
import { arrowIcon, checkIcon, glyphs, illustrations, ribbonArt } from './services-art.js';

// Vite can serve the original URLs directly in dev. Only the production build
// needs the fingerprint map, which imports hundreds of individual asset modules.
const asset = import.meta.env.DEV
  ? path => `/assets/${path}`
  : (await import('./assets.js')).asset;

const ARROW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 17L17 7M17 17V7H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Entries whose "feature" is switched off in site-features.js are left out.
const enabled = (items) => items.filter((it) => !it.feature || features[it.feature]);
// FAQ answers may carry another wording for when a feature is off.
const answer = (it) => Object.entries(it.aWhenOff ?? {}).find(([f]) => !features[f])?.[1] ?? it.a;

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

const richQuote = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');

// Share the device frames across projects. Only the surfaces inside them change.
function showcase(projects) {
  const data = projects.map(p => {
    const s = p.showcase ?? {};
    return {
      domain: p.domain ?? new URL(p.link.href, document.baseURI).hostname,
      stamp: p.stamp,
      browser: s.browser ?? p.images[0],
      fit: s.fit,
      phone: s.phone ?? p.images[1] ?? p.images[0],
      detail: s.detail?.image ?? p.images[2] ?? p.images[0],
      detailLabel: s.detail?.label ?? 'Crafted Detail',
      story: s.story?.image ?? p.images[0],
      storyLabel: s.story?.label ?? 'Featured Story',
      edit: s.edit?.images ?? p.images.slice(0, 3),
      editLabel: s.edit?.label ?? 'Collection Edit',
    };
  });
  const image = (src, fit) =>
    `<img src="${asset(src)}" alt="" loading="lazy" decoding="async"${fit === 'contain' ? ' class="cs-fit"' : fit === 'bottom' ? ' class="cs-bottom"' : ''}>`;
  const layers = render => data.map((s, i) =>
    `<span class="cs-layer" data-layer="${i}">${render(s)}</span>`).join('');
  const screens = key => data.map((s, i) =>
    `<div class="cs-screen" data-layer="${i}">${image(s[key], key === 'browser' && s.fit)}</div>`).join('');

  return `
        <div class="cs-stage" aria-hidden="true">
          <div class="cs-rig">
            <div class="cs-halo"></div>
            <svg class="cs-lines" viewBox="0 0 640 500" fill="none">
              <path d="M48 168V92a24 24 0 0 1 24-24h58" stroke="url(#cs-arc)" stroke-width="1.2" opacity=".55"/>
              <path d="M518 424h26a26 26 0 0 0 26-26v-54" stroke="url(#cs-arc)" stroke-width="1.2" opacity=".45"/>
              <defs>
                <linearGradient id="cs-arc" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#a870ff"/>
                  <stop offset="1" stop-color="#d7b68a" stop-opacity=".2"/>
                </linearGradient>
              </defs>
            </svg>

            <div class="cs-stamp cs-slot">${layers(s => esc(s.stamp ?? ''))}</div>

            <div class="cs-browser">
              <div class="cs-browser-depth"></div>
              <div class="cs-browser-bar">
                <div class="cs-dots"><i></i><i></i><i></i></div>
                <div class="cs-url">
                  <svg viewBox="0 0 16 16"><path d="M8 2a3 3 0 0 0-3 3v1.5H4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1h-1V5a3 3 0 0 0-3-3Zm-1.7 4.5V5a1.7 1.7 0 1 1 3.4 0v1.5H6.3Z" fill="currentColor"/></svg>
                  <span class="cs-slot">${layers((s) => esc(s.domain))}</span>
                </div>
                <div class="cs-browser-icons">
                  <svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
                  <svg viewBox="0 0 16 16"><rect x="3" y="4" width="8" height="9" rx="1.6" stroke="currentColor" stroke-width="1.3" fill="none"/><path d="M5.5 4V3a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>
                </div>
              </div>
              <div class="cs-browser-view">
                ${screens('browser')}
                <div class="cs-glare"></div>
              </div>
            </div>

            <div class="cs-float cs-float--detail cs-slot">
              ${layers(s => `
                <span class="cs-detail">
                  ${image(s.detail)}
                  <span class="cs-float-lines"><strong>${esc(s.detailLabel)}</strong><span></span><span></span></span>
                </span>`)}
            </div>

            <div class="cs-float cs-float--story cs-slot">
              ${layers(s => `
                <span class="cs-float-head">${esc(s.storyLabel)}</span>
                <span class="cs-float-story-img">${image(s.story)}</span>`)}
            </div>

            <div class="cs-float cs-float--edit">
              <div class="cs-slot">
                ${layers(s => `
                  <span class="cs-float-head">${esc(s.editLabel)}</span>
                  <span class="cs-float-strip">${s.edit.map(src => image(src)).join('')}</span>`)}
              </div>
              <div class="cs-float-progress"><i></i></div>
            </div>

            <div class="cs-phone">
              <div class="cs-phone-island"></div>
              <div class="cs-phone-view">
                ${screens('phone')}
                <div class="cs-glare"></div>
              </div>
            </div>
          </div>
        </div>`;
}

function carousel() {
  const projects = content.carousel3d;
  const slides = projects.map((p, i) => {
    const num = String(i + 1).padStart(2, '0');
    return `
            <article id="case-${i}" class="cs-slide${i === 0 ? ' is-active' : ''}" role="tabpanel"
              aria-labelledby="case-tab-${i}" data-cs-index="${i}"${i ? ' inert' : ''}>
              <div class="cs-eyebrow">
                <span class="cs-eyebrow-label">${esc(p.eyebrow ?? `${num} / Featured Case Study`)}</span>
                ${p.badge ? `<span class="cs-eyebrow-badge">${esc(p.badge)}</span>` : ''}
              </div>
              <div class="cs-title-mask"><h2 class="cs-title${p.title.length > 14 ? ' cs-title--long' : ''}">${esc(p.title)}</h2></div>
              <p class="cs-intro">${esc(p.intro)}</p>
              <p class="cs-quote">${richQuote(p.quote)}</p>
              <a class="cs-cta" href="${esc(p.link.href)}" target="_blank" rel="noopener">
                <span>${esc(p.link.label)}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>
              </a>
              <div class="cs-tags">
                ${p.categories.map((c) => `<span class="cs-tag"><i></i>${esc(c)}</span>`).join('')}
              </div>
            </article>`;
  }).join('');

  return `
  <section class="carousle-3d-outer" id="projects" aria-label="Featured case studies">
    <div class="carousle-3d">
      <div class="cs-bg" aria-hidden="true"><div class="cs-grid"></div></div>
      <div class="cs-container">
        <div class="cs-copy">
          <div class="cs-stack">${slides}
          </div>
          <div class="cs-pager" role="tablist" aria-label="Choose a project">
            ${projects.map((p, i) => `
              <button type="button" id="case-tab-${i}" class="cs-dot${i === 0 ? ' is-active' : ''}"
                role="tab" aria-controls="case-${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"
                aria-label="${esc(p.title)}">${String(i + 1).padStart(2, '0')}</button>`).join('')}
            <span class="cs-track" aria-hidden="true"><i></i></span>
          </div>
        </div>
        ${showcase(projects)}
      </div>
    </div>
  </section>`;
}

// One Services card; "icon" and "art" are keys into services-art.js. A card with "labelWhenOff"
// stays visible while its feature is off: it shows that label and drops the link to the hidden page.
const isOff = (c) => Boolean(c.feature) && !features[c.feature];
const serviceCard = (c) => `
              <article class="svc-card svc-card--${c.art}">
                <div class="svc-card__tilt">
                  <div class="svc-glass"></div>
                  <div class="svc-icon">${glyphs[c.icon]}</div>${isOff(c) ? `
                  <p class="svc-soon">${esc(c.labelWhenOff)}</p>` : ''}
                  <div class="svc-body">
                    <h3 class="svc-title">${withBreaks(c.title)}</h3>
                    <ul class="svc-list">
                      ${c.items.map((li) => `<li>${checkIcon}<span>${esc(li)}</span></li>`).join('\n                      ')}
                    </ul>
                    ${isOff(c) ? '' : `<a class="svc-cta" href="${esc(c.link.href)}" aria-label="${esc(c.link.label)}: ${esc(c.title.replace('<br>', ''))}">
                      <span>${esc(c.link.label)}</span><span class="svc-cta__btn">${arrowIcon}</span>
                    </a>`}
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
            <div class="svc-cards">${s.columns.filter((c) => !isOff(c) || c.labelWhenOff).map(serviceCard).join('')}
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
              <p>${esc(answer(it))}</p>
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
              ${enabled(f.nav).map((n) => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join('\n              ')}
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
  target.innerHTML = [carousel(), combined(), goodFit(), faq(), footer()].join('\n');
}
