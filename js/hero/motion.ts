import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { gsap } from '../gsap-setup.js';
import { MathUtils, Vector2 } from 'three';

// GSAP owns these offsets. The frame loop composes them with idle and
// interaction transforms, so scroll reversal never restarts an animation.
export function useMotion(art: HTMLElement) {
  const pose = useMemo(() => ({
    browser: 0, knot: 0, phone: 0, cursor: 0, lights: 0,
    yaw: 0, tilt: 0, spin: 0, lift: 0, reach: 0, zoom: 0, spread: 0, exit: 0,
  }), []);
  const canvas = useThree(state => state.gl.domElement);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const warmed = useRef(false);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      intro.current = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
        .fromTo(canvas, { opacity: 0, y: 36, x: 24, scale: .92 },
          { opacity: 1, y: 0, x: 0, scale: 1, duration: 1.22, ease: 'power2.out', clearProps: 'transform' }, 0)
        .to(pose, { browser: 1, duration: 1.45, ease: 'power3.out' }, 0)
        .to(pose, { knot: 1, duration: 1.4, ease: 'power1.inOut' }, .14)
        .to(pose, { phone: 1, duration: 1.4 }, .57)
        .to(pose, { cursor: 1, duration: 1.14 }, .94)
        .to(pose, { lights: 1, duration: 1.75 }, .35);
      gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: art, start: 'top 13%', end: 'bottom 19%',
          scrub: .42, invalidateOnRefresh: true,
        },
      })
        .to(pose, { yaw: .09, spin: .19, lift: 21, reach: .28, zoom: 1 })
        .to(pose, { yaw: .13, tilt: .08, spin: .49, lift: 40, reach: .54, spread: .38 })
        .to(pose, { yaw: -.06, tilt: -.08, spin: 1.02, lift: 56, reach: .77, spread: 1 })
        .to(pose, { spin: 1.3, exit: 1, zoom: 0, spread: .4 });
    });
    return () => {
      intro.current = null;
      warmed.current = false;
      ctx.revert();
    };
  }, [art, canvas, pose]);

  // Draw once at zero opacity. Advance only on rendered frames, before
  // the scene composes its transforms at priority -1.
  useFrame((_, delta) => {
    const timeline = intro.current;
    if (!timeline) return;
    if (!warmed.current) {
      warmed.current = true;
      // The next frame runs after Three has drawn all materials once.
      requestAnimationFrame(() => art.dispatchEvent(new Event('scene-ready')));
      return;
    }
    if (document.documentElement.hasAttribute('data-loading')) return;
    timeline.time(timeline.time() + Math.min(delta, .05));
    if (timeline.progress() === 1) intro.current = null;
  }, -2);
  return pose;
}

export function usePointer(art: HTMLElement) {
  const state = useMemo(() => ({
    target: new Vector2(), position: new Vector2(), drag: new Vector2(),
    rotation: new Vector2(), velocity: new Vector2(), last: new Vector2(),
    active: -1, over: false, phone: false, hover: 0, lift: 0, release: 0,
  }), []);
  useEffect(() => {
    const hero = art.closest<HTMLElement>('.studio-hero')!;
    const move = (e: PointerEvent) => {
      const bounds = hero.getBoundingClientRect();
      const intensity = e.pointerType === 'touch' ? .4 : 1;
      state.target.set(
        ((e.clientX - bounds.left) / bounds.width * 2 - 1) * intensity,
        (1 - (e.clientY - bounds.top) / bounds.height * 2) * intensity,
      );
      if (e.pointerId !== state.active) return;
      state.velocity.set(e.clientY-state.last.y, e.clientX-state.last.x).multiplyScalar(.008).clampScalar(-.16,.16);
      state.drag.add(state.velocity).clampScalar(-1.18, 1.18);
      state.last.set(e.clientX, e.clientY);
    };
    const leave = () => {
      state.target.set(0,0);
      state.over = state.phone = false;
    };
    const end = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.type === 'pointercancel') leave();
      if (e.pointerId !== state.active) return;
      state.active = -1;
      state.release = .55;
      art.style.cursor = state.over ? 'grab' : '';
    };
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('blur', leave);
    return () => {
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      window.removeEventListener('blur', leave);
    };
  }, [art, state]);
  return state;
}

export function advancePointer(p: ReturnType<typeof usePointer>, dt: number) {
  p.position.lerp(p.target, 1 - Math.exp(-4.6 * dt));
  p.hover = MathUtils.damp(p.hover, p.over || p.active >= 0 ? 1 : 0, 6, dt);
  p.lift = MathUtils.damp(p.lift, p.phone ? 1 : 0, 6, dt);
  p.velocity.multiplyScalar(Math.exp(-8 * dt));
  if (p.active === -1) {
    p.drag.addScaledVector(p.velocity, dt * 30).clampScalar(-1.3,1.3);
    p.release -= dt;
    if (p.release < 0) p.drag.multiplyScalar(Math.exp(-1.75 * dt));
  }
  p.rotation.lerp(p.drag, 1 - Math.exp(-11 * dt));
}
