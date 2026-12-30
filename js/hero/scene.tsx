import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  BufferGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, ShaderMaterial, Vector3, PerspectiveCamera,
} from 'three';
import { BrowserWindow, CursorModel, Smartphone } from './models';
import { sculptureGeometry, shadow, vertex, violet } from './materials';
import { advancePointer, useMotion, usePointer } from './motion';

const { sin, cos } = Math;
const { smoothstep } = MathUtils;

function Shadow({ tint }: { tint: number[] }) {
  return <mesh>
    <planeGeometry />
    <shaderMaterial vertexShader={vertex} fragmentShader={shadow} transparent depthWrite={false}
      uniforms={{ tint: { value: new Vector3(...tint) }, strength: { value: .5 } }} />
  </mesh>;
}

function placeShadow(mesh: Mesh, x: number, y: number, width: number, height: number, lift: number, opacity: number) {
  const blur = 1 + lift * .009;
  mesh.position.set(x,y,0);
  mesh.scale.set(width*blur, height*blur, 1);
  (mesh.material as ShaderMaterial).uniforms.strength.value = opacity / blur;
}

type Props = { art: HTMLElement; night: boolean; low: boolean };

export function HeroScene({ art, night, low }: Props) {
  const browser = useRef<Group>(null!);
  const phone = useRef<Group>(null!);
  const pointer = useRef<Group>(null!);
  const stage = useRef<Group>(null!);
  const ground = useRef<Group>(null!);
  const time = useRef(0);
  const spin = useRef(0);
  const pose = useMotion(art);
  const mouse = usePointer(art);
  const size = useThree(s => s.size);
  const camera = useThree(s => s.camera) as PerspectiveCamera;
  const lighting = useMemo(() => ({ uLight: { value: 0 }, uNight: { value: 0 }, uHover: { value: 0 } }), []);
  const knot = useMemo(() => new Mesh(
    sculptureGeometry(low),
    new ShaderMaterial({ vertexShader: vertex, fragmentShader: violet, uniforms: { ...lighting } }),
  ), [lighting, low]);

  useEffect(() => () => {
    knot.material.dispose();
    knot.geometry.dispose();
  }, [knot]);

  useEffect(() => {
    // World units correspond to a 900 x 740 artboard at the focal plane.
    camera.zoom = Math.min(1, (size.width/size.height) / (900/740));
    camera.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((_, delta) => {
    const dt = document.documentElement.hasAttribute('data-loading') ? 0 : Math.min(delta, .05);
    time.current += dt;
    const t = time.current;
    advancePointer(mouse, dt);
    const { x, y } = mouse.position;
    const { hover, lift, rotation } = mouse;
    const { yaw, tilt, reach, spread, exit, zoom } = pose;
    const b = 1-pose.browser, k = 1-pose.knot, p = 1-pose.phone, c = 1-pose.cursor;
    const sway = low ? .6 : 1;
    const bob = sin(t*1.04)*5*sway;
    const float = sin(t*1.22 + .7)*7*sway;
    const drift = sin(t*1.48 - .8)*7*sway;
    spin.current += dt * (.34 + hover*.32);
    const phase = spin.current;
    camera.position.set(x*4, y*3, 4000 - zoom*52);
    stage.current.scale.setScalar(1 - .16*exit);
    stage.current.position.y = -exit * 50;

    lighting.uLight.value = .6*sin(t*.76) + x*.38 + zoom*.6 + 1 - pose.lights;
    lighting.uNight.value = night ? 1 : 0;
    lighting.uHover.value = hover;

    browser.current.position.set(6 + 6*x + 90*yaw + b*42, 38 + bob + 4*y - b*68, -135 - b*600 - spread*210);
    browser.current.rotation.set(
      -.445 + .018*cos(t*.67) - y*.027 + tilt,
      -.49 + .025*sin(t*.51) + x*.046 + yaw - .21*b,
      -.124 + .009*sin(t*.45) + .1*b, 'ZXY',
    );

    knot.position.set(33 + x*10 - 15*spread, 82 + 5*y + float - k*75, 245 - 450*k + 115*spread);
    knot.scale.setScalar((.965 + .022*hover + .006*cos(phase*2.4)) * (1 - .999*k));
    knot.rotation.set(
      .088*sin(phase*1.4) - y*.126 + rotation.x + k*.46 + spread*.29,
      -.12 + .125*cos(phase) + x*.185 + rotation.y + pose.spin*.68,
      -.17 + .077*sin(phase*.94) - k*1.38 + pose.spin*.87,
      'ZXY',
    );

    // Keep the whole handset in front of the knot, even at maximum tilt.
    phone.current.position.set(204 + x*12 + p*100 + 17*spread, -98 + drift + 10*y + lift*12 - p*140 + pose.lift, 745 - p*400 + 73*spread);
    phone.current.scale.setScalar(.925 * (1 - .999*p));
    phone.current.rotation.set(-.49 - y*.06 + .025*sin(t*.9), -.46 + .045*cos(t*.82) + x*.074 - .28*spread + p*.58,
      -.296 + .02*sin(t*.74) - p*.32, 'ZXY');
    const screen = phone.current.getObjectByName('phone-screen') as Mesh<BufferGeometry, MeshBasicMaterial>;
    screen.material.color.setScalar(1 + lift*.45);

    // Project the cursor tip towards the drawn CTA, press, then withdraw.
    const beat = (t + 5) % 11;
    const aim = (smoothstep(beat, 0, .85) - smoothstep(beat, 1.28, 2.38)) * (1 - reach);
    const hit = smoothstep(beat, .85, 1.02) - smoothstep(beat, 1.02, 1.28);
    pointer.current.position.set(
      -258 + x*18 - c*84 + 30*reach + aim*61,
      -188 + y*13 + 5*cos(t*1.8) - c*96 + 62*reach + aim*99,
      278 + 35*x - c*215 - 45*hit,
    );
    pointer.current.rotation.set(-.28 - y*.05, -.35 + .07*sin(t*1.25) + x*.095, .04*cos(t) + c*.46 - reach*.27);
    pointer.current.scale.setScalar((1 - .09*hit)*(1 - .999*c));
    const ripple = browser.current.getObjectByName('ripple') as Mesh<BufferGeometry, MeshBasicMaterial>;
    const wave = smoothstep(beat, .98, 1.6);
    ripple.scale.setScalar(1 + wave*1.3);
    ripple.material.opacity = (beat >= .98 ? 1-wave : 0) * (1-reach);

    const opacity = pose.lights * (1 - exit);
    const cast = browser.current.getObjectByName('knot-shadow') as Mesh<BufferGeometry, MeshBasicMaterial>;
    cast.material.opacity = smoothstep(pose.knot, .35, 1);
    const shadows = ground.current.children as Mesh[];
    placeShadow(shadows[0], 10, -285, 877, 96, bob, .66*opacity);
    placeShadow(shadows[1], 84, -297, 804, 121, float, .4*opacity);
    placeShadow(shadows[2], -285+x*15, -288, 220, 53, aim*70, .81*opacity);
    placeShadow(shadows[3], 236+x*12, -326, 370, 55, drift+lift*12+pose.lift, .83*opacity);
  }, -1);

  return <group ref={stage}>
    <group ref={ground}>
      <Shadow tint={night ? [.29,.06,.81] : [.46,.12,.72]} />
      <Shadow tint={night ? [.68,.23,1] : [.81,.44,1]} />
      <Shadow tint={night ? [.12,.01,.29] : [.32,.06,.48]} />
      <Shadow tint={night ? [.1,.01,.19] : [.2,.04,.35]} />
    </group>
    <group ref={browser} scale-x={.95}>
      <BrowserWindow lighting={lighting} night={night} low={low} />
    </group>
    <primitive object={knot}
      onPointerOver={() => { mouse.over = true; art.style.cursor = 'grab'; }}
      onPointerOut={() => {
        mouse.over = false;
        if (mouse.active < 0) art.style.cursor = '';
      }}
      onPointerDown={(event: ThreeEvent<PointerEvent>) => {
        if (event.button !== 0 || mouse.active >= 0) return;
        mouse.active = event.pointerId;
        mouse.last.set(event.clientX, event.clientY);
        mouse.velocity.set(0,0);
        art.setPointerCapture(event.pointerId);
        art.style.cursor = 'grabbing';
      }} />
    <group ref={phone}
      onPointerOver={(e) => { e.stopPropagation(); mouse.phone = true; }}
      onPointerOut={() => { mouse.phone = false; }}>
      <Smartphone lighting={lighting} knot={knot} />
    </group>
    <group ref={pointer}><CursorModel lighting={lighting} /></group>
  </group>;
}
