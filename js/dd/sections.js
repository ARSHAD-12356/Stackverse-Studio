// /design-development: sections below the hero, initialised in page order AFTER the hero's
// ScrollTrigger exists. Each runs in its own try/catch so one failure can't break the rest.
// refreshPriority falls in page order (hero = 0, then -1, -2, ...).
import { ScrollTrigger } from '../gsap-setup.js';

export async function initDdSections() {
  let priority = 0;
  const next = () => --priority;

  try {
    const { initServicesList } = await import('./services-list.js');
    initServicesList({ refreshPriority: next() });
  } catch (e) { console.error(e); }

  // How We Work is awaited: its pin must exist before Sticky Projects measures its start.
  try {
    const { initHowWeWork } = await import('./how-we-work.js');
    await initHowWeWork({ refreshPriority: next() });
  } catch (e) { console.error(e); }

  try {
    const { initStickyProjects } = await import('./sticky-projects.js');
    initStickyProjects({ refreshPriority: next() });
  } catch (e) { console.error(e); }

  ScrollTrigger.refresh();
}
