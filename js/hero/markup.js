// Inserted by Vite in dev and at build time. Links and copy work before WebGL loads.
const escape = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const arrow = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

export function heroMarkup({ headline, headlineAccent, description, cta, primaryLink, stat }) {
  const lines = headline.map((line, index) => {
    const words = line.split(' ').map((word) => `<span class="hero-word">${escape(word)}</span>`).join(' ');
    const end = index === headline.length - 1 ? ` <em>${escape(headlineAccent)}</em>` : '';
    return `<span class="hero-line">${words}${end}</span>`;
  });
  return `<section class="studio-hero" aria-labelledby="hero-title">
    <div class="hero-stage">
      <div class="hero-copy">
        <h1 id="hero-title">${lines.join(' ')}</h1>
        <p>${escape(description)}</p>
        <div class="hero-actions">
          <a class="studio-pill" data-magnetic href="${escape(cta.href)}"><span>${escape(cta.label)}</span>${arrow('M5 19 19 5M5 5h14v14')}</a>
          <a class="hero-work" data-magnetic href="${escape(primaryLink.href)}">${escape(primaryLink.label)}${arrow('M1 12h21M14 4l8 8-8 8')}</a>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true"><div class="hero-canvas"></div></div>
    </div>
    <div class="hero-info">
      <div class="studio-rule" aria-hidden="true"></div>
      <div class="hero-mark" aria-hidden="true"><i></i><i></i><i></i></div>
      <p><strong><span>${escape(stat.count)}</span>+</strong> ${escape(stat.label)}</p>
      <p class="hero-since">${escape(stat.since)}</p>
      <a href="#projects"><span>Scroll to explore</span>${arrow('M12 2v19M4 13l8 8 8-8')}</a>
    </div>
  </section>`;
}
