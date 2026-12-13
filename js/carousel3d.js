// 3D ring carousel: three rings of six cards rise through a pinned black section while
// spinning; the project text above switches as each ring passes. Port of
// init3DCarouselSequence() from new-home.js with identical maths.
import Splitting from 'splitting';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';
import { registerRefreshHook } from './lenis-setup.js';

export const CAROUSEL_REFRESH_PRIORITY = 3; // page order: carousel 3 > combined 2 > cards 1

export function initCarousel3d() {
  const section = document.querySelector('.carousle-3d');
  if (!section) return;

  section.style.touchAction = 'pan-y';
  section.querySelectorAll('.carousle-3d-images-wrapper, .image-anchor, .single-3d-image').forEach((el) => {
    el.style.touchAction = 'pan-y';
  });

  Splitting({ target: ['.carousle-content-middle h3', '.carousle-intro h2'] });

  const textBlocks = gsap.utils.toArray('.inner-content-3d');
  const imageRings = gsap.utils.toArray('.carousle-3d-images-wrapper');
  if (!textBlocks.length || textBlocks.length !== imageRings.length) {
    console.warn('[carousle-3d] Expected matching textBlocks/imageRings; skipping init.');
    return;
  }

  // ---- Geometry ----
  const cardSizeVW = 10;
  const verticalArcFactor = 85;
  const maxWrapperTilt = 3;
  let radiusFactor = 350;
  let radius = 380;
  let verticalArc = 85;

  const recalcGeometry = () => {
    const vw = window.innerWidth;
    const root = document.documentElement.style;
    if (vw < 768) {
      radius = 150;
      verticalArc = 28;
      root.setProperty('--img-w', `${vw * 0.22}px`);
      root.setProperty('--img-h', `${vw * 0.22}px`);
    } else {
      radiusFactor = vw >= 2500 ? 450 : vw > 1921 ? 400 : 350;
      const scale = gsap.utils.clamp(0.55, 1, vw / 1200);
      radius = radiusFactor * scale;
      verticalArc = verticalArcFactor * scale;
      const imgSize = (vw * cardSizeVW) / 100;
      root.setProperty('--img-w', `${imgSize}px`);
      root.setProperty('--img-h', `${imgSize}px`);
    }
  };
  recalcGeometry();

  const ringCache = new Map();
  const getRingParts = (ring) => {
    let parts = ringCache.get(ring);
    if (!parts) {
      parts = {
        setRotation: gsap.quickSetter(ring, 'rotation', 'deg'),
        items: Array.from(ring.querySelectorAll('.image-anchor')).map((anchor) => ({
          anchor,
          card: anchor.querySelector('.single-3d-image'),
          lastZIndex: null,
        })),
      };
      ringCache.set(ring, parts);
    }
    return parts;
  };

  const update3DRing = (ring, wrapRotation) => {
    const { setRotation, items } = getRingParts(ring);
    const count = items.length;
    if (!count) return;
    const step = 360 / count;

    setRotation(Math.sin(((wrapRotation * Math.PI) / 180) * 2) * -maxWrapperTilt);

    for (let i = 0; i < count; i++) {
      const item = items[i];
      const norm = (((i * step + wrapRotation) % 360) + 360) % 360;
      const signed = norm > 180 ? norm - 360 : norm;
      const rad = (signed * Math.PI) / 180;
      const facing = Math.cos(rad);

      const x = Math.sin(rad) * radius;
      const z = Math.cos(rad) * radius;
      const y = facing * verticalArc;
      const tilt = -signed * 0.15;
      const scale = 0.6 + ((facing + 1) / 2) * 0.52;
      const zIndex = Math.round((z + radius) * 10);

      if (item.lastZIndex !== zIndex) {
        item.lastZIndex = zIndex;
        item.anchor.style.zIndex = zIndex;
      }
      if (item.card) {
        item.card.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${tilt}deg) scale(${scale})`;
      }
    }
  };

  const RING_START_Y = '70vh';
  imageRings.forEach((ring) => {
    update3DRing(ring, 0);
    gsap.set(ring, { y: RING_START_Y, opacity: 1, force3D: true });
  });

  // ---- Text blocks ----
  const rowsOf = (block) => block.querySelectorAll('.carousle-content-top, .carousle-content-middle, .carousle-content-bottom');

  textBlocks.forEach((block) => {
    gsap.set(block, { autoAlpha: 0, y: 0 });
    gsap.set(rowsOf(block), { opacity: 0, y: 25 });
    const h2Chars = block.querySelectorAll('.carousle-intro h2 .char');
    if (h2Chars.length) {
      gsap.set(h2Chars, { filter: 'blur(10px) brightness(50%)', opacity: 0.3, display: 'inline-block' });
    }
  });

  const animateHeadingFilter = (block) => {
    const chars = block.querySelectorAll('.carousle-intro h2 .char');
    if (!chars.length) return;
    gsap.killTweensOf(chars);
    gsap.set(chars, { filter: 'blur(5px) brightness(50%)', opacity: 0.3 });
    gsap.to(chars, { filter: 'blur(0px) brightness(100%)', opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out' });
  };

  const animateQuoteChars = (block) => {
    const chars = block.querySelectorAll('.carousle-content-middle h3 .char');
    if (!chars.length) return;
    gsap.killTweensOf(chars);
    gsap.set(chars, { transformOrigin: '50% 100%', scaleY: 0 });
    gsap.to(chars, { scaleY: 1, duration: 0.35, ease: 'power3.out', stagger: 0.012 });
  };

  const animateCounter = (block) => {
    const numEl = block.querySelector('.count-num');
    const target = parseFloat(block.dataset.count) || 0;
    if (!numEl) return;
    block._countTween?.kill();
    if (prefersReducedMotion) {
      numEl.textContent = String(target);
      return;
    }
    const c = { val: 0 };
    numEl.textContent = '0';
    block._countTween = gsap.to(c, {
      val: target,
      duration: 1.2,
      ease: 'power2.out',
      onUpdate: () => { numEl.textContent = Math.round(c.val); },
    });
  };

  const triggerBlockAnimation = (block) => {
    gsap.to(rowsOf(block), { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08, overwrite: 'auto' });
    animateHeadingFilter(block);
    animateQuoteChars(block);
    animateCounter(block);
  };

  let activeBlockIndex = -1;
  let blockTransitionTl = null;

  const showBlock = (newIndex) => {
    const nextBlock = textBlocks[newIndex];
    const prevBlock = textBlocks[activeBlockIndex];
    if (!nextBlock) return;

    blockTransitionTl?.kill();
    blockTransitionTl = gsap.timeline({ onComplete: () => { blockTransitionTl = null; } });

    const switching = prevBlock && prevBlock !== nextBlock;
    if (switching) {
      blockTransitionTl.to(prevBlock, { autoAlpha: 0, duration: 0.25, ease: 'power2.inOut' }, 0);
      const prevChars = prevBlock.querySelectorAll('.carousle-intro h2 .char');
      if (prevChars.length) {
        blockTransitionTl.to(prevChars, { filter: 'blur(5px) brightness(30%)', opacity: 0.3, duration: 0.25, ease: 'power2.inOut' }, 0);
      }
    }
    blockTransitionTl.to(nextBlock, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.inOut' }, switching ? 0.08 : 0);
  };

  const updateActiveBlockIndex = (newIndex) => {
    if (activeBlockIndex === newIndex) return;
    showBlock(newIndex);
    triggerBlockAnimation(textBlocks[newIndex]);
    activeBlockIndex = newIndex;
  };

  ScrollTrigger.create({
    trigger: section,
    start: 'top 65%',
    refreshPriority: CAROUSEL_REFRESH_PRIORITY,
    onEnter: () => {
      if (activeBlockIndex === -1) updateActiveBlockIndex(0);
    },
    onLeaveBack: () => {
      textBlocks.forEach((block) => {
        gsap.to(rowsOf(block), { opacity: 0, y: 25, duration: 0.3, overwrite: 'auto' });
        gsap.to(block, { autoAlpha: 0, duration: 0.3, overwrite: 'auto' });
      });
      activeBlockIndex = -1;
    },
  });

  // ---- Durations derived from where ring 1's cards sit (identical to live) ----
  const RING_DURATION = 3;
  const RING_OVERLAP = 0.15;
  const sectionTop = section.getBoundingClientRect().top;
  const sectionHeight = section.offsetHeight;
  const ringTravel = 1.7 * sectionHeight;
  let ringTop = Infinity;
  let ringBottom = -Infinity;
  imageRings[0].querySelectorAll('.single-3d-image').forEach((card) => {
    const rect = card.getBoundingClientRect();
    ringTop = Math.min(ringTop, rect.top - sectionTop);
    ringBottom = Math.max(ringBottom, rect.bottom - sectionTop);
  });
  const ringHiddenAtStart = Math.max(0, (RING_DURATION * (ringTop - sectionHeight)) / ringTravel);
  const ringHiddenAtEnd = Math.max(0, (RING_DURATION * (ringTravel - ringBottom)) / ringTravel);
  const RING_STEP = RING_DURATION - ringHiddenAtStart - ringHiddenAtEnd - RING_OVERLAP;
  const CAROUSEL_DURATION = 2 * RING_STEP + RING_DURATION;

  const BLOCK_2_AT = (RING_DURATION - ringHiddenAtEnd) / CAROUSEL_DURATION;
  const BLOCK_3_AT = (RING_STEP + RING_DURATION - ringHiddenAtEnd) / CAROUSEL_DURATION;

  const CAROUSEL_SCRUB_END = `+=${(500 * CAROUSEL_DURATION) / 9}%`;
  const CAROUSEL_PIN_END = `+=${(500 * CAROUSEL_DURATION) / 9 - 50}%`;

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: CAROUSEL_PIN_END,
    pin: true,
    anticipatePin: 1,
    refreshPriority: CAROUSEL_REFRESH_PRIORITY,
    invalidateOnRefresh: true,
  });

  const masterTl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: CAROUSEL_SCRUB_END,
      scrub: 0.8,
      refreshPriority: CAROUSEL_REFRESH_PRIORITY,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        updateActiveBlockIndex(p < BLOCK_2_AT ? 0 : p < BLOCK_3_AT ? 1 : 2);
      },
    },
  });

  imageRings.forEach((ring, i) => {
    const rot = { deg: 0 };
    const at = i * RING_STEP;
    if (i === 0) {
      masterTl.to(ring, { y: '-100vh', duration: 3, ease: 'none' }, at);
    } else {
      masterTl.fromTo(ring, { y: RING_START_Y }, { y: '-100vh', duration: 3, ease: 'none', immediateRender: false }, at);
    }
    masterTl.to(rot, { deg: -360, duration: 3, ease: 'none', onUpdate: () => update3DRing(ring, rot.deg) }, at);
  });

  registerRefreshHook(recalcGeometry);
}
