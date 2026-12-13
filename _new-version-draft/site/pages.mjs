// All page markup. Contact details, projects and articles come from content.json;
// the copy for each page is written here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { stack, screen, compare, flow } from './visuals.mjs';

const content = JSON.parse(readFileSync(resolve('content.json'), 'utf8'));
const { contact, projects, articles, about } = content;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const todo = (value, label) => (value ? esc(value) : `<span class="todo">Add ${label}</span>`);

const email = () => (contact.email ? `<a class="link" href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>` : todo('', 'your email'));
const phone = () => (contact.phone ? `<a class="link" href="tel:${esc(contact.phone.replace(/[^\d+]/g, ''))}">${esc(contact.phone)}</a>` : todo('', 'your phone'));
const insta = () => (contact.instagram ? `<a class="link" href="${esc(contact.instagram)}" target="_blank" rel="noopener">Instagram</a>` : todo('', 'your Instagram'));

const NAV = [
  ['/design-development', 'Websites'],
  ['/digital-marketing', 'Marketing'],
  ['/work', 'Work'],
  ['/about', 'About'],
  ['/insights', 'Insights'],
];

const btn = (href, label, cls = '') => `<a class="btn ${cls}" href="${href}"><span>${label}</span></a>`;
const rows = (items, cls = '') => `<dl class="rows ${cls}">${items.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;

const header = (path) => {
  const links = NAV.map(([h, l]) => `<li><a href="${h}"${path === h || path.startsWith(`${h}/`) ? ' aria-current="page"' : ''}>${l}</a></li>`).join('');
  return `
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header" data-header>
    <a class="site-header__logo" href="/" aria-label="Stackverse Studio, home">
      <img class="logo-dark" src="/assets/images/stackverse-header-logo.png" width="1339" height="361" alt="">
      <img class="logo-light" src="/assets/images/stackverse-header-logo-white.png" width="1339" height="361" alt="">
    </a>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul>${links}</ul>
      ${btn('/contact', 'Start a project', 'btn--small')}
    </nav>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-menu-toggle><span>Menu</span></button>
  </header>`;
};

const cta = (title = 'Tell us what you are building.', text = 'A few lines are enough to start. We will reply with questions, not a sales pitch.') => `
  <section class="cta">
    <div class="wrap cta__in">
      <h2 data-words>${title}</h2>
      <div><p>${text}</p>${btn('/contact', 'Start a project', 'btn--white')}</div>
    </div>
  </section>`;

const footer = () => `
  <footer class="site-footer">
    <div class="wrap">
      <div class="site-footer__top">
        <a class="site-footer__logo" href="/" aria-label="Stackverse Studio, home"><img src="/assets/images/stackverse-header-logo-white.png" width="1339" height="361" alt="" loading="lazy"></a>
        <nav aria-label="Footer"><ul>${NAV.map(([h, l]) => `<li><a class="link" href="${h}">${l}</a></li>`).join('')}<li><a class="link" href="/contact">Contact</a></li></ul></nav>
        <ul><li>${email()}</li><li>${phone()}</li><li>${insta()}</li></ul>
      </div>
      <p class="site-footer__legal">© ${new Date().getFullYear()} Stackverse Studio</p>
    </div>
  </footer>`;

const faq = (items) => `
  <section class="section"><div class="wrap split">
    <h2 data-words>Questions people ask</h2>
    <div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div></section>`;

const projectCard = (p) => `
  <a class="project" href="/work/${p.slug}">
    <div class="project__media">${screen(p.visual)}</div>
    <div class="project__text"><h3>${esc(p.name)}</h3><p>${esc(p.type)}</p></div>
  </a>`;

const sampleNotice = '<p class="notice">Sample projects. Replace them with your own in content.json before launch.</p>';

/* ---------- Pages ---------- */

const LAYER_COPY = [
  ['Strategy', 'We agree on who the site is for and what it has to do. Every later decision is checked against this.'],
  ['Words', 'Copy comes before design, so pages are shaped around what you need to say. No filler text to replace later.'],
  ['Design', 'Type, colour and layout that belong to your brand, shown to you on real pages at phone and desktop size.'],
  ['Code', 'A fast, accessible build that your team can update without calling a developer for every change.'],
  ['Growth', 'Search, ads and content that bring the right people in, and regular improvements once they arrive.'],
];

const home = () => `
  <section class="layers" data-layers>
    <div class="wrap layers__grid">
      <div class="layers__visual">${stack()}</div>
      <div class="layers__copy">
        <div class="layers__panel layers__panel--hero" data-panel>
          <h1 data-words>Websites built layer by layer.</h1>
          <p class="lead">Stackverse Studio plans, writes, designs and builds websites, then helps the right people find them.</p>
          <div class="actions">${btn('/contact', 'Start a project')}<a class="link" href="/work">See the work</a></div>
        </div>
        ${LAYER_COPY.map(([t, d]) => `<div class="layers__panel" data-panel><h2>${t}</h2><p class="lead">${d}</p></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section--dark">
    <div class="wrap">
      <div class="head"><h2 data-words>Selected work</h2><a class="link" href="/work">All projects</a></div>
      ${sampleNotice}
      <div class="deck">${projects.slice(0, 3).map((p, i) => `<div class="deck__item" style="--i:${i}">${projectCard(p)}</div>`).join('')}</div>
    </div>
  </section>

  <section class="section section--alt">
    <div class="wrap">
      <h2 class="narrow" data-words>Build it, then bring people to it.</h2>
      <div class="doors">
        <a class="door" href="/design-development"><h3>Websites</h3><p>Strategy, copy, design and development for new sites and full redesigns.</p><span class="door__go">How we build websites</span></a>
        <a class="door" href="/digital-marketing"><h3>Marketing</h3><p>SEO, ads, social and email that send people to pages worth landing on.</p><span class="door__go">How we bring people in</span></a>
      </div>
    </div>
  </section>

  <section class="section"><div class="wrap">
    <p class="statement" data-scrub>Too many websites are finished on launch day and then forgotten. We build yours so it can keep changing with your business.</p>
  </div></section>
  ${cta()}`;

const design = () => `
  <section class="page-hero page-hero--dark">
    <div class="wrap">
      <div class="page-hero__row">
        <h1 data-words>From a rough plan to a site you are proud to send.</h1>
        <div><p class="lead">We handle strategy, copy, design and development, so nothing gets lost between teams.</p>${btn('/contact', 'Start a project', 'btn--white')}</div>
      </div>
      ${compare()}
      <p class="hint">Drag the divider to compare the plan with the finished page.</p>
    </div>
  </section>

  <section class="section"><div class="wrap split">
    <h2 data-words>What you get</h2>
    ${rows([
    ['Site strategy', 'Goals, audience and a page map you can approve before any design starts.'],
    ['Copywriting', 'Clear headlines and page copy, written with you and for your customers.'],
    ['Interface design', 'Every key page designed for phone and desktop, with a reusable set of parts.'],
    ['Development', 'Clean, quick code with motion where it helps and none where it distracts.'],
    ['Content editing', 'A simple way to update text, images and posts yourself.'],
    ['Launch and care', 'Testing, redirects, analytics and someone to call after launch.'],
  ])}
  </div></section>

  <section class="section section--alt"><div class="wrap">
    <h2 class="narrow" data-words>How a project runs</h2>
    <ol class="steps">
      ${[
    ['Talk', 'You explain the business. We ask about customers, competitors and what is not working today.'],
    ['Map', 'You receive a page plan and a fixed scope, so cost and timing are clear.'],
    ['Make', 'Copy and design move together. You review real pages, not mood boards.'],
    ['Build', 'We develop, test on real devices and load your content.'],
    ['Launch', 'We go live with you, watch the first days closely and fix what comes up.'],
  ].map(([t, d]) => `<li><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}
    </ol>
  </div></section>
  ${faq([
    ['Can you redesign our existing site?', 'Yes. We start by finding what already works, so useful pages and search rankings are protected.'],
    ['Do we need to write the content?', 'No. We can write it with you. If you already have copy, we will edit it to fit the new pages.'],
    ['Can we update the site ourselves?', 'Yes. We set up editing for the parts you will change often and show your team how to use it.'],
    ['How much does a website cost?', 'It depends on the number of pages and what they need to do. After the first call we send a fixed scope and price.'],
  ])}
  ${cta('Have a site in mind?')}`;

const marketing = () => `
  <section class="page-hero">
    <div class="wrap page-hero__center">
      <h1 data-words>Bring the right people to the right page.</h1>
      <p class="lead">More traffic is easy to buy. We look for people who need what you sell, then make sure the page answers them.</p>
      ${btn('/contact', 'Plan a campaign')}
    </div>
  </section>
  <section class="section section--dark"><div class="wrap">${flow()}</div></section>

  <section class="section"><div class="wrap">
    <h2 class="narrow" data-words>Four ways in</h2>
    <div class="channels">
      ${[
    ['Search', 'We fix technical problems, find what customers search for and write pages that answer them.', ['Technical checks', 'Keyword research', 'Content plan']],
    ['Ads', 'Small tests first, then more budget behind the ads that bring real enquiries.', ['Search and social ads', 'Landing pages', 'Conversion tracking']],
    ['Social', 'A posting rhythm your team can keep, with designs that look like your brand.', ['Content calendar', 'Post design', 'Short video edits']],
    ['Email', 'Useful messages to people who already know you, sent at sensible times.', ['Welcome series', 'Newsletters', 'List clean-up']],
  ].map(([t, d, l]) => `<article><h3>${t}</h3><p>${d}</p><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></article>`).join('')}
    </div>
  </div></section>

  <section class="section section--alt"><div class="wrap">
    <p class="statement" data-scrub>You get a short report in plain language: what we did, what it cost, what came back and what we will change next.</p>
  </div></section>
  ${faq([
    ['Should we start with SEO or ads?', 'Ads if you need results and answers soon, SEO if you can invest for longer. <a class="link" href="/insights/seo-or-ads-where-to-start">This article explains the difference.</a>'],
    ['Do you guarantee first place on Google?', 'No, and nobody honestly can. We agree on goals we can influence and show you the progress.'],
    ['Who owns the ad accounts?', 'You do. Accounts and data stay in your name, even if we stop working together.'],
  ])}
  ${cta('Want better enquiries?')}`;

const work = () => `
  <section class="page-hero"><div class="wrap page-hero__row">
    <h1 data-words>Work we can stand behind.</h1>
    <p class="lead">A few projects, shown properly: the problem, what we made and what changed.</p>
  </div></section>
  <section class="section section--tight"><div class="wrap">
    ${sampleNotice}
    <div class="work-grid">${projects.map(projectCard).join('')}</div>
  </div></section>
  ${cta('Yours could be next.')}`;

const project = (p, i) => {
  const next = projects[(i + 1) % projects.length];
  return `
  <article>
    <section class="page-hero"><div class="wrap">
      <a class="link back" href="/work">All work</a>
      <h1 data-words>${esc(p.name)}</h1>
      <p class="lead">${todo(p.summary, 'a one-line summary')}</p>
    </div></section>
    <div class="wrap"><div class="case-media">${screen(p.visual)}</div></div>
    <section class="section"><div class="wrap">
      ${rows([
    ['Service', esc(p.type)],
    ['The brief', todo(p.brief, 'what the client needed')],
    ['What we made', todo(p.work, 'what you designed and built')],
    ['What changed', todo(p.result, 'a real, confirmed result')],
    ['Live site', p.liveUrl ? `<a class="link" href="${esc(p.liveUrl)}" target="_blank" rel="noopener">Visit the site</a>` : todo('', 'the live link')],
  ])}
    </div></section>
  </article>
  <a class="next" href="/work/${next.slug}"><div class="wrap"><span>Next project</span><strong>${esc(next.name)}</strong></div></a>`;
};

const aboutPage = () => `
  <section class="page-hero"><div class="wrap">
    <h1 class="wide" data-words>One studio for ideas, code and growth.</h1>
  </div></section>
  <section class="section section--dark"><div class="wrap about-band">
    <img src="/assets/images/stackverse-icon-white.png" width="361" height="361" alt="" data-fold>
    <p class="statement" data-scrub>Our logo is a folded ribbon, and that is how we work: design and development are one strip, seen from two sides.</p>
  </div></section>
  <section class="section"><div class="wrap split">
    <h2 data-words>What we hold on to</h2>
    ${rows([
    ['Say it simply', 'If a customer would not use a word, it does not belong on the page.'],
    ['Show real things early', 'You see working pages as soon as they exist, while changes are still cheap.'],
    ['Leave you in control', 'Your domain, accounts, code and content stay yours.'],
    ['Finish the small parts', 'Empty states, error messages and slow connections get attention too.'],
  ])}
  </div></section>
  <section class="section section--alt"><div class="wrap split">
    <h2 data-words>Studio facts</h2>
    ${rows([
    ['Started', todo(about.founded, 'the year you started')],
    ['Team', todo(about.teamSize, 'your team size')],
    ['Projects delivered', todo(about.projectsDelivered, 'a real number')],
    ['Based in', todo(contact.city, 'your city')],
  ], 'rows--facts')}
  </div></section>
  ${cta('Come and talk to us.')}`;

const field = (id, label, input) => `<div class="field"><label for="${id}">${label}</label>${input}<p class="field__error" id="${id}-error" hidden></p></div>`;

const contactPage = () => `
  <section class="page-hero page-hero--contact"><div class="wrap contact">
    <div class="contact__intro">
      <h1 data-words>Start with a few lines.</h1>
      <p class="lead">Tell us what you do and what you would like to change. Rough notes are fine.</p>
      ${rows([['Email', email()], ['Phone', phone()], ['Studio', todo(contact.city, 'your city')], ['Social', insta()]], 'rows--facts')}
    </div>
    <form class="form" data-form novalidate>
      ${field('name', 'Your name', '<input id="name" name="name" autocomplete="name" required aria-describedby="name-error">')}
      ${field('email', 'Email', '<input id="email" name="email" type="email" autocomplete="email" required aria-describedby="email-error">')}
      <fieldset><legend>What do you need?</legend><div class="chips">
        ${['New website', 'Redesign', 'Marketing', 'Not sure yet'].map((x, i) => `<label><input type="radio" name="need" value="${x}"${i ? '' : ' checked'}><span>${x}</span></label>`).join('')}
      </div></fieldset>
      ${field('message', 'About the project', '<textarea id="message" name="message" rows="5" required aria-describedby="message-error"></textarea>')}
      <button class="btn" type="submit"><span>Send enquiry</span></button>
      <p class="form__status" role="status" data-status></p>
    </form>
  </div></section>`;

const insights = () => `
  <section class="page-hero"><div class="wrap page-hero__row">
    <h1 data-words>Notes for people planning a website.</h1>
    <p class="lead">Short, practical answers to questions that come up before and during a project.</p>
  </div></section>
  <section class="section section--tight"><div class="wrap">
    <ul class="articles">${articles.map((a) => `<li><a href="/insights/${a.slug}"><span>${esc(a.topic)}</span><h2>${esc(a.title)}</h2><p>${esc(a.intro)}</p></a></li>`).join('')}</ul>
  </div></section>
  ${cta('Have a question we should answer?', 'Send it over. If it helps you, it will probably help someone else too.')}`;

const article = (a) => `
  <article class="article"><div class="wrap">
    <a class="link back" href="/insights">All insights</a>
    <h1 data-words>${esc(a.title)}</h1>
    <div class="prose"><p class="lead">${esc(a.intro)}</p>${a.sections.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}</div>
  </div></article>
  <section class="section section--alt"><div class="wrap split"><h2>Keep reading</h2>
    <ul class="articles articles--small">${articles.filter((x) => x !== a).map((x) => `<li><a href="/insights/${x.slug}"><span>${esc(x.topic)}</span><h3>${esc(x.title)}</h3></a></li>`).join('')}</ul>
  </div></section>`;

const notFound = () => `
  <section class="page-hero page-hero--404"><div class="wrap"><h1 data-words>This layer does not exist.</h1><p class="lead">The page may have moved, or the link has a typo.</p>${btn('/', 'Go to the home page')}</div></section>`;

const suffix = ' | Stackverse Studio';
export const routes = {
  index: { title: 'Stackverse Studio | Websites built layer by layer', description: 'Stackverse Studio plans, writes, designs and builds websites, then helps the right people find them.', body: home },
  'design-development': { title: `Website design and development${suffix}`, description: 'Strategy, copy, design and development for new websites and redesigns.', body: design, dark: true },
  'digital-marketing': { title: `Digital marketing${suffix}`, description: 'SEO, ads, social and email that bring the right people to your website.', body: marketing },
  work: { title: `Work${suffix}`, description: 'Website and marketing projects by Stackverse Studio.', body: work },
  about: { title: `About${suffix}`, description: 'One studio for ideas, code and growth.', body: aboutPage },
  contact: { title: `Contact${suffix}`, description: 'Tell Stackverse Studio about your project.', body: contactPage },
  insights: { title: `Insights${suffix}`, description: 'Practical notes for people planning a website.', body: insights },
  404: { title: `Page not found${suffix}`, description: 'Page not found.', body: notFound },
  ...Object.fromEntries(projects.map((p, i) => [`work/${p.slug}`, { title: p.name + suffix, description: `${p.name}: ${p.type}.`, body: () => project(p, i) }])),
  ...Object.fromEntries(articles.map((a) => [`insights/${a.slug}`, { title: a.title + suffix, description: a.intro, body: () => article(a) }])),
};

export function renderPage(key) {
  const page = routes[key];
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <link rel="icon" type="image/png" href="/assets/images/stackverse-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400..800&display=swap">
  <link rel="stylesheet" href="/css/base.css">
  <link rel="stylesheet" href="/css/visuals.css">
  <link rel="stylesheet" href="/css/pages.css">
  <script>document.documentElement.classList.add('js')</script>
</head>
<body class="${page.dark ? 'starts-dark' : 'starts-light'}">
  ${header(key === 'index' ? '/' : `/${key}`)}
  <main id="main">${page.body()}</main>
  ${footer()}
  <script type="module" src="/js/main.js"></script>
</body>
</html>`;
}
