// Combined scroll section: services panel slides up, three image columns converge, the
// wrapper zooms, the side columns part, the last middle image scales to fill the screen,
// then three text blocks reveal over it. Port of setupCombinedScrollAnimation().
import { gsap, ScrollTrigger } from './gsap-setup.js';
import { initImageTrail } from './hover-trail.js';
import { splitTextForReveal } from './reveal-text.js';

export const COMBINED_REFRESH_PRIORITY = 2;

// Services background: white -> off-white once its top passes the viewport middle.
export function initServicesBackground() {
  const services = document.querySelector('.services-section');
  if (!services) return;
  let isOffWhite = null;
  new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const midpoint = entry.rootBounds ? entry.rootBounds.bottom : window.innerHeight / 2;
      const next = entry.boundingClientRect.top <= midpoint;
      if (next !== isOffWhite) {
        isOffWhite = next;
        services.classList.toggle('off-white-bg', next);
      }
    }
  }, { rootMargin: '0px 0px -50% 0px', threshold: 0 }).observe(services);
}

export function initCombinedScroll() {
  const mainContainer = document.querySelector('.combind-scroll-animation');
  if (!mainContainer) return;

  const serviceSection = document.querySelector('.services-section-outer');
  const wrapper = document.querySelector('.scroll-images-wrapper');
  const trailController = initImageTrail();

  splitTextForReveal();

  const leftCol = document.querySelector('.tl-scroll-img-left');
  const rightCol = document.querySelector('.tl-scroll-img-right');
  const middleCol = document.querySelector('.tl-scroll-img-middle');
  if (!leftCol || !rightCol || !middleCol) return;

  const isMobile = window.innerWidth < 768;
  const middleImgs = middleCol.querySelectorAll('.middle-img, .moving-img');
  const lastMiddleImg = middleCol.querySelector('.tl-zoom-full-img');
  const beforeLastImgs = Array.from(middleImgs).filter((img) => img !== lastMiddleImg);

  const wrapOne = document.querySelector('.reveal-wrapper-one');
  const wrapTwo = document.querySelector('.reveal-wrapper-two');
  const wrapThree = document.querySelector('.reveal-wrapper-three');

  const WRAPPER_SCALE = 1.6;
  const getPositions = () => {
    const vh = window.innerHeight;
    const leftImgs = leftCol.querySelectorAll('.moving-img');
    const lastLeftImg = leftImgs[leftImgs.length - 1];
    const leftStartY = -(leftCol.offsetHeight - (lastLeftImg ? lastLeftImg.offsetHeight : 0));

    const leftGap = parseFloat(getComputedStyle(leftCol).gap) || 0;
    const leftGapCenter = (leftImgs[0] ? leftImgs[0].offsetHeight : 0) + leftGap / 2;
    const leftTargetY = vh / (2 * WRAPPER_SCALE) - leftGapCenter;

    const middleFirstH = middleImgs[0] ? middleImgs[0].offsetHeight : 0;
    const middleStartY = vh - middleFirstH;
    const middleGap = parseFloat(getComputedStyle(middleCol).gap) || 0;
    const middleTargetStage1Y = vh / 2 - (middleFirstH + middleGap / 2);

    return { leftStartY, leftTargetY, middleStartY, middleTargetStage1Y };
  };

  const byWidth = (mobile, tablet, laptop, desktop) => {
    const w = window.innerWidth;
    return w < 768 ? mobile : w < 1024 ? tablet : w < 1280 ? laptop : desktop;
  };
  const getMiddleColEnd = () => byWidth('5%', '-38%', '-35%', '-40%');
  const getScaleValue = () => byWidth(12, 7, 6, 4.5);
  const getBeforeLastImgTopVal = () => byWidth('-35%', '10%', '25%', '30%');

  gsap.set([wrapOne, wrapTwo, wrapThree], {
    xPercent: -50, yPercent: -50, left: '50%', top: '50%', opacity: 0, scale: 1.15, willChange: 'transform, opacity',
  });
  if (lastMiddleImg) gsap.set(lastMiddleImg, { willChange: 'transform' });

  const initial = getPositions();
  gsap.set([leftCol, rightCol], { y: initial.leftStartY });
  gsap.set(middleCol, { y: initial.middleStartY });

  const VH_PER_TL_SECOND = 115;
  const TEXT_REVEAL_SCROLL_FACTOR = 0.6;
  const PIN_RELEASE_LEAD = 0.2 * TEXT_REVEAL_SCROLL_FACTOR;
  const tl = gsap.timeline();

  const servicesScrollVh = serviceSection ? Math.max(100, (serviceSection.offsetHeight / window.innerHeight) * 100) : 100;
  const STAGE_0_DURATION = servicesScrollVh / VH_PER_TL_SECOND;

  // Stage 0: services panel slides up off the pinned stage.
  if (serviceSection) {
    gsap.to(serviceSection, {
      yPercent: -100,
      ease: 'none',
      scrollTrigger: {
        trigger: mainContainer,
        start: 'top top',
        end: () => `+=${Math.round(STAGE_0_DURATION * VH_PER_TL_SECOND)}%`,
        scrub: true,
        refreshPriority: COMBINED_REFRESH_PRIORITY,
        invalidateOnRefresh: true,
      },
    });
  }

  // Stage 1: columns open up and converge.
  const stage1 = STAGE_0_DURATION;
  tl.to('.moving-col', { gap: '40vh', ease: 'none', duration: 0.6 }, stage1);
  tl.to([leftCol, rightCol], { y: () => getPositions().leftTargetY, ease: 'none', duration: 0.6 }, stage1);
  tl.to(middleCol, { y: () => getPositions().middleTargetStage1Y, ease: 'none', duration: 0.6 }, stage1);

  // Stage 2: gap closes, wrapper zooms 1.6x.
  const stage2 = stage1 + 0.6;
  tl.to('.moving-col', { gap: '10vh', ease: 'none', duration: 0.6 }, stage2);
  tl.to(wrapper, { scale: WRAPPER_SCALE, transformOrigin: 'center center', ease: 'none', duration: 0.6 }, stage2);
  tl.to([leftCol, rightCol], { y: () => getPositions().leftTargetY, ease: 'none', duration: 0.6 }, stage2);
  tl.to(middleCol, { y: () => getMiddleColEnd(), ease: 'none', duration: 0.6 }, stage2);

  // Stage 3: side columns part; "Average is expensive" text moves in.
  const stage3 = stage2 + 0.6;
  if (isMobile) {
    tl.to('.left-beforelast', { xPercent: -100, ease: 'none', duration: 0.3 }, stage3);
    tl.to('.right-beforelast', { xPercent: 100, ease: 'none', duration: 0.3 }, stage3);
    tl.to(beforeLastImgs, { yPercent: -220, ease: 'none', duration: 0.3 }, stage3);
  } else {
    tl.to(leftCol, { x: '-35%', ease: 'none', duration: 0.3 }, stage3);
    tl.to(rightCol, { x: '35%', ease: 'none', duration: 0.3 }, stage3);
    tl.to(beforeLastImgs, { y: '-35%', ease: 'none', duration: 0.3 }, stage3);
    tl.to(lastMiddleImg, { y: '35%', ease: 'none', duration: 0.3 }, stage3);
  }
  tl.to('.img-scroll-middle-text .tl-section-headline-one', { y: -40, duration: 0.15, ease: 'power3.out' }, stage3);
  tl.to('.img-scroll-middle-text .tl-banner-description', { opacity: 1, y: -40, duration: 0.3, ease: 'power3.out' }, stage3);
  tl.to('.img-scroll-middle-text .tl-banner-description .char', { opacity: 1, scale: 1, duration: 0.25, stagger: { amount: 0.15, from: 'start' }, ease: 'power2.out' }, stage3);

  // Stage 4: last middle image scales to fill and darkens; everything else fades.
  const stage4 = stage3 + 0.3;
  tl.to(middleCol, { gap: '10vh', zIndex: 999, ease: 'none', duration: 1.0 }, stage4);
  tl.to(lastMiddleImg, { zIndex: 9999, y: () => getBeforeLastImgTopVal(), scale: () => getScaleValue(), ease: 'power2.inOut', duration: 1 }, stage4);
  tl.to(lastMiddleImg.querySelector('.img-dark-overlay'), { opacity: 1, ease: 'power2.inOut', duration: 1 }, stage4);
  tl.set('.img-scroll-middle-text', { zIndex: -10 }, stage4);
  tl.to('.img-scroll-middle-text', { opacity: 0, y: -20, duration: 0.3, ease: 'power2.in' }, stage4 + 0.3);
  tl.to(wrapper.querySelectorAll('.moving-img img'), { opacity: 0, ease: 'power1.out', duration: 2.0 }, stage4 + 0.7);

  // Stage 5: three text reveals over the black frame; the image trail switches on.
  const stage5 = stage4 + 0.52;
  tl.add(buildTextReveals(wrapOne, wrapTwo, wrapThree, TEXT_REVEAL_SCROLL_FACTOR), stage5);
  attachTrailController(tl, trailController, stage5);

  const scrubEnd = () => `+=${Math.round(tl.duration() * VH_PER_TL_SECOND)}%`;
  const pinEnd = () => `+=${Math.round((tl.duration() - PIN_RELEASE_LEAD) * VH_PER_TL_SECOND)}%`;

  ScrollTrigger.create({
    trigger: mainContainer,
    start: 'top top',
    end: pinEnd,
    pin: true,
    anticipatePin: 1,
    refreshPriority: COMBINED_REFRESH_PRIORITY,
    invalidateOnRefresh: true,
  });

  ScrollTrigger.create({
    trigger: mainContainer,
    start: 'top top',
    end: scrubEnd,
    scrub: 0.5,
    animation: tl,
    refreshPriority: COMBINED_REFRESH_PRIORITY,
    invalidateOnRefresh: true,
  });
}

function buildTextReveals(wrapOne, wrapTwo, wrapThree, scrollFactor) {
  const reveal = gsap.timeline();
  const centred = { xPercent: -50, yPercent: -50 };

  reveal.to(wrapOne, { opacity: 1, scale: 1, ...centred, ease: 'power2.out', duration: 1 }, 0);
  reveal.to(wrapOne.querySelectorAll('.char'), { opacity: 1, scale: 1, filter: 'blur(0px) brightness(100%)', duration: 0.3, stagger: { each: 0.02, from: 'start' }, ease: 'power2.out' }, 0);
  reveal.to(wrapOne, { opacity: 0, scale: 0.9, ...centred, ease: 'power2.in', duration: 0.6 }, 0.9);

  // Block two reveals word-by-word (chars shown, words blurred).
  const twoWords = wrapTwo.querySelectorAll('.word');
  const twoChars = wrapTwo.querySelectorAll('.char');
  gsap.set(twoChars, { opacity: 1, filter: 'blur(0px)', scale: 1, willChange: 'auto' });
  gsap.set(twoWords, { opacity: 0, filter: 'blur(8px) brightness(30%)', willChange: 'filter, opacity' });
  reveal.to(wrapTwo, { opacity: 1, scale: 1, ...centred, ease: 'power2.out', duration: 0.5 }, 1.43);
  reveal.to(twoWords, { opacity: 1, filter: 'blur(0px) brightness(100%)', duration: 0.4, stagger: { amount: 0.5, from: 'start' }, ease: 'power2.out' }, 1.43);
  reveal.to(wrapTwo, { opacity: 0, scale: 0.9, ...centred, ease: 'power2.in', duration: 0.6 }, 2.2);

  reveal.to(wrapThree, { opacity: 1, scale: 1, ...centred, ease: 'power2.out', duration: 0.5 }, 2.72);
  reveal.to(wrapThree.querySelectorAll('.char'), { opacity: 1, scale: 1, filter: 'blur(0px) brightness(100%)', duration: 0.35, stagger: { each: 0.012, from: 'start' }, ease: 'power2.out' }, 2.72);
  reveal.to(wrapThree, { opacity: 1, ...centred, duration: 0.7 }, 2.7);

  reveal.timeScale(1 / scrollFactor);
  return reveal;
}

function attachTrailController(tl, trail, onTime) {
  if (!trail) return;
  let active = false;
  tl.eventCallback('onUpdate', () => {
    const t = tl.time();
    const should = t >= onTime && t <= tl.duration();
    if (should && !active) {
      active = true;
      trail.start();
    } else if (!should && active) {
      active = false;
      trail.stop();
    }
  });
}
