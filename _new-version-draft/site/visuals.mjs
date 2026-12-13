// Original vector visuals. Colors come from classes in css/visuals.css (brand tokens).

const bar = (x, y, w, h = 8, c = 'v-line', r = 4) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;

const planes = {
  strategy: `${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path class="v-grid" d="M${40 + i * 60} 40V360M40 ${40 + i * 53}H400"/>`).join('')}
    <path class="v-route" d="M70 320 L160 230 L250 260 L370 90"/>
    ${[[70, 320], [160, 230], [250, 260], [370, 90]].map(([x, y]) => `<circle class="v-dot" cx="${x}" cy="${y}" r="10"/>`).join('')}`,
  words: `${bar(50, 60, 250, 26, 'v-ink')}${bar(50, 100, 180, 26, 'v-ink')}
    ${[160, 184, 208, 232].map((y, i) => bar(50, y, [330, 300, 320, 190][i], 9)).join('')}
    ${bar(50, 284, 120, 34, 'v-accent', 17)}${bar(190, 297, 80, 9)}`,
  design: `<circle class="v-on" cx="130" cy="140" r="72"/><path class="v-on-soft" d="M230 68H370V212H230Z"/>
    <path class="v-on-soft" d="M58 340L130 240L202 340Z"/>${bar(230, 250, 140, 18, 'v-on', 9)}${bar(230, 284, 100, 18, 'v-on-soft', 9)}${bar(230, 318, 60, 18, 'v-on-soft', 9)}`,
  code: `${[[50, 120], [80, 190], [110, 150], [110, 220], [80, 90], [50, 60], [50, 170], [80, 240]].map(([x, w], i) => `${bar(x, 64 + i * 36, w, 11, i % 3 ? 'v-on-soft' : 'v-light', 5)}${bar(x + w + 14, 64 + i * 36, 44, 11, 'v-on-faint', 5)}`).join('')}`,
  growth: `${bar(40, 36, 70, 12, 'v-ink', 6)}${bar(250, 37, 36, 8)}${bar(300, 37, 36, 8)}${bar(350, 34, 52, 16, 'v-ink', 8)}
    ${bar(40, 92, 210, 24, 'v-ink', 5)}${bar(40, 126, 150, 24, 'v-ink', 5)}${bar(40, 170, 170, 8)}${bar(40, 186, 130, 8)}${bar(40, 212, 92, 28, 'v-accent', 14)}
    <path class="v-tint" d="M270 92H402V240H270Z"/><path class="v-route v-route--growth" d="M284 220L318 186L346 198L388 120"/>
    ${[40, 164, 288].map((x) => `<rect class="v-tint" x="${x}" y="272" width="114" height="92" rx="8"/>`).join('')}`,
};

export const LAYERS = ['strategy', 'words', 'design', 'code', 'growth'];

export const stack = (cls = '') => `
  <div class="stack ${cls}" data-stack aria-hidden="true">
    <div class="stack__scene">
      ${LAYERS.map((l, i) => `<div class="plane plane--${l}" style="--i:${i}"><svg viewBox="0 0 440 400">${planes[l]}</svg></div>`).join('')}
    </div>
  </div>`;

const screens = {
  shop: `<rect class="v-tint" x="40" y="80" width="330" height="330" rx="10"/><path class="v-accent" d="M130 330L205 160L280 330Z"/>
    ${bar(410, 96, 280, 30, 'v-ink')}${bar(410, 138, 200, 30, 'v-ink')}${bar(410, 196, 320, 9)}${bar(410, 216, 290, 9)}${bar(410, 236, 220, 9)}
    ${bar(410, 280, 150, 44, 'v-accent', 22)}${[410, 500, 590, 680].map((x) => `<rect class="v-tint" x="${x}" y="350" width="78" height="60" rx="8"/>`).join('')}`,
  editorial: `${bar(40, 96, 560, 48, 'v-ink')}${bar(40, 156, 400, 48, 'v-ink')}
    <rect class="v-deep" x="40" y="236" width="440" height="174" rx="10"/><circle class="v-light" cx="370" cy="320" r="52"/>
    ${[250, 272, 294, 316, 338].map((y, i) => bar(510, y, [250, 230, 246, 210, 130][i], 9)).join('')}`,
  dashboard: `<rect class="v-deep" x="0" y="48" width="170" height="402"/>${[90, 124, 158, 192].map((y) => bar(28, y, 96, 10, 'v-on-soft')).join('')}
    ${[200, 396, 592].map((x) => `<rect class="v-tint" x="${x}" y="80" width="176" height="96" rx="10"/>${bar(x + 18, 104, 70, 20, 'v-ink')}${bar(x + 18, 140, 100, 8)}`).join('')}
    <rect class="v-tint" x="200" y="196" width="568" height="214" rx="10"/><path class="v-route" d="M228 370L330 320L430 340L540 262L640 284L740 222"/>`,
  landing: `<rect class="v-brand" x="0" y="48" width="800" height="240"/>${bar(220, 108, 360, 30, 'v-on')}${bar(270, 150, 260, 30, 'v-on')}${bar(325, 212, 150, 40, 'v-on', 20)}
    ${[40, 288, 536].map((x) => `<rect class="v-tint" x="${x}" y="318" width="224" height="92" rx="10"/>${bar(x + 20, 342, 120, 12, 'v-ink')}${bar(x + 20, 368, 170, 8)}`).join('')}`,
};

// A generic browser frame; a stand-in until a real screenshot is supplied.
export const screen = (kind) => `
  <svg class="screen" viewBox="0 0 800 450" aria-hidden="true">
    <rect class="v-paper" width="800" height="450"/>${screens[kind] ?? screens.shop}
    <rect class="v-chrome" width="800" height="48"/>${[24, 44, 64].map((x) => `<circle class="v-line" cx="${x}" cy="24" r="6"/>`).join('')}${bar(300, 15, 200, 18, 'v-paper', 9)}
  </svg>`;

// Plan -> finished comparison for the websites page.
export const compare = () => {
  const b = (x, y, w, h, r = 6) => `<rect class="v-wire" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  return `
  <div class="compare" data-compare>
    <div class="compare__layer">
      <svg viewBox="0 0 800 450" aria-hidden="true"><rect class="v-blueprint" width="800" height="450"/>
      ${b(40, 80, 330, 330)}<path class="v-wire" d="M40 80L370 410M370 80L40 410"/>${b(410, 96, 280, 72)}${b(410, 196, 320, 50)}${b(410, 280, 150, 44, 22)}${[410, 500, 590, 680].map((x) => b(x, 350, 78, 60)).join('')}${b(24, 14, 100, 20)}${b(300, 14, 200, 20)}</svg>
    </div>
    <div class="compare__layer compare__layer--top">${screen('shop')}</div>
    <span class="compare__tag compare__tag--a">Finished</span><span class="compare__tag compare__tag--b">Plan</span>
    <input class="compare__range" type="range" min="0" max="100" value="55" aria-label="Compare the plan with the finished page">
  </div>`;
};

const channels = [['Search', 70], ['Ads', 190], ['Social', 310], ['Email', 430]];
export const flow = () => `
  <svg class="flow" data-flow viewBox="0 0 1000 500" role="img" aria-label="Search, ads, social and email all lead to your website, which leads to enquiries">
    ${channels.map(([, y]) => `<path class="flow__path" pathLength="1" d="M190 ${y}C360 ${y} 360 250 500 250"/>`).join('')}
    <path class="flow__path flow__path--out" pathLength="1" d="M640 250H810"/>
    ${channels.map(([n, y]) => `<g><rect class="flow__node" x="30" y="${y - 30}" width="160" height="60" rx="30"/><text x="110" y="${y + 7}">${n}</text></g>`).join('')}
    <path class="flow__site" d="M500 180L660 150V320L500 350Z"/><text class="flow__site-text" x="580" y="257">Your site</text>
    <rect class="flow__node" x="810" y="220" width="160" height="60" rx="30"/><text x="890" y="257">Enquiries</text>
  </svg>`;
