import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { HeroScene } from './scene';

function AdaptiveResolution({ ceiling }: { ceiling: number }) {
  const setDpr = useThree(state => state.setDpr);
  const [dpr, change] = useState(Math.min(ceiling, 1.25));
  useEffect(() => setDpr(dpr), [dpr, setDpr]);
  const [sample] = useState({ frames: 0, seconds: 0 });
  useFrame((_, delta) => {
    if (delta > .4) return;
    sample.frames++;
    sample.seconds += delta;
    if (sample.seconds < 3) return;
    const fps = sample.frames / sample.seconds;
    if (fps < 36 && dpr > 1) change(Math.max(1, dpr - .25));
    else if (fps > 57 && dpr < ceiling) change(Math.min(ceiling, dpr + .125));
    sample.seconds = sample.frames = 0;
  });
  return null;
}

type CanvasProps = { art: HTMLElement; fail: () => void };
function StudioCanvas({ art, fail }: CanvasProps) {
  const [visible, setVisible] = useState(true);
  const isLoading = () => document.documentElement.hasAttribute('data-loading');
  const [loading, setLoading] = useState(isLoading);
  const isNight = () => document.documentElement.dataset.studioTheme === 'dark';
  const [night, setNight] = useState(isNight);
  const [low] = useState(() => matchMedia('(max-width: 768px)').matches || navigator.hardwareConcurrency <= 4);
  const ceiling = Math.min(window.devicePixelRatio, low ? 1.5 : 2);
  useEffect(() => {
    let shown = true;
    const update = () => setVisible(shown && !document.hidden);
    const io = new IntersectionObserver(([entry]) => { shown = entry.isIntersecting; update(); });
    io.observe(art);
    const sync = () => {
      setNight(isNight());
      setLoading(isLoading());
    };
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributeFilter: ['data-studio-theme', 'data-loading'] });
    sync();
    document.addEventListener('visibilitychange', update);
    art.addEventListener('webglcontextlost', fail, true);
    return () => {
      observer.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
      art.removeEventListener('webglcontextlost', fail, true);
    };
  }, [art, fail]);

  // Warm up on demand under the logo. Don't fill the GPU queue with hidden frames.
  const frameloop = !visible ? 'never' : loading ? 'demand' : 'always';
  return <Canvas frameloop={frameloop} dpr={Math.min(ceiling, 1.25)} flat
    camera={{ position: [0,0,4000], fov: 2*Math.atan(370/4000)*180/Math.PI, near: 100, far: 6500 }}
    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
    <AdaptiveResolution ceiling={ceiling} />
    <HeroScene art={art} low={low} night={night} />
  </Canvas>;
}

export function mountScene(art: HTMLElement, fallback: () => void) {
  if (!window.WebGL2RenderingContext) return fallback();
  let mounted = true;
  function dispose() {
    if (!mounted) return;
    mounted = false;
    root.unmount();
  }
  function fail() {
    requestAnimationFrame(() => {
      if (!mounted) return;
      dispose();
      fallback();
    });
  }
  const root = createRoot(art.querySelector('.hero-canvas')!, { onUncaughtError: fail });
  root.render(<StudioCanvas art={art} fail={fail} />);
  return dispose;
}
