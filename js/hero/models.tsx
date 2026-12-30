import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  ExtrudeGeometry, Mesh, OrthographicCamera, Scene, ShaderMaterial, Shape,
  ShapeGeometry, Vector3, WebGLRenderTarget, type BufferGeometry,
} from 'three';
import { browserSurface, phoneSurface, sculptureShadow } from './screens';
import { chrome, pointerGlass, vertex, violet } from './materials';

export type Lighting = {
  uLight: { value: number };
  uNight: { value: number };
  uHover: { value: number };
};

function rounded(w: number, h: number, r: number) {
  const x = w/2, y = h/2;
  const path = new Shape();
  path.moveTo(-x+r, -y);
  path.lineTo(x-r, -y);
  path.absarc(x-r, -y+r, r, -Math.PI/2, 0, false);
  path.lineTo(x, y-r);
  path.absarc(x-r, y-r, r, 0, Math.PI/2, false);
  path.lineTo(-x+r, y);
  path.absarc(-x+r, y-r, r, Math.PI/2, Math.PI, false);
  path.lineTo(-x, -y+r);
  path.absarc(-x+r, -y+r, r, Math.PI, Math.PI*1.5, false);
  return path;
}

// Preserve the physical dimensions on every face, including the curved corners.
function screen(w: number, h: number, r: number) {
  const geo = new ShapeGeometry(rounded(w, h, r), 12);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, .5 + position.getX(i)/w, .5 + position.getY(i)/h);
  }
  return geo;
}

function shell(outline: Shape, depth: number, bevel: number) {
  return new ExtrudeGeometry(outline, {
    depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 10,
  }).translate(0, 0, -depth/2);
}

type FinishProps = {
  lighting: Lighting;
  tint: [number, number, number];
  opacity?: number;
};
function Finish({ lighting, tint, opacity = 1 }: FinishProps) {
  const uniforms = { ...lighting, uTint: { value: new Vector3(...tint) }, uOpacity: { value: opacity } };
  return <shaderMaterial vertexShader={vertex} fragmentShader={chrome} uniforms={uniforms}
    transparent={opacity < 1} depthWrite={opacity === 1} />;
}

export function BrowserWindow({ lighting, night, low }: { lighting: Lighting; night: boolean; low: boolean }) {
  const plate = useMemo(() => shell(rounded(799, 510, 32), 12, 9), []);
  const trim = useMemo(() => shell(rounded(791, 502, 29), 1, 4), []);
  const face = useMemo(() => screen(784, 495, 25), []);
  const ui = useMemo(() => browserSurface(night, low), [night, low]);
  const shadow = useMemo(() => sculptureShadow(night), [night]);
  useEffect(() => () => shadow.dispose(), [shadow]);
  useEffect(() => () => ui.dispose(), [ui]);
  return <>
    <mesh geometry={plate}>
      <Finish lighting={lighting} tint={[.63,.27,.91]} opacity={.87} />
    </mesh>
    <mesh geometry={trim} position-z={15}>
      <Finish lighting={lighting} tint={[.78,.6,.89]} />
    </mesh>
    <mesh geometry={face} position-z={20}>
      <meshBasicMaterial map={ui} toneMapped={false} />
    </mesh>
    <mesh name="knot-shadow" geometry={face} position-z={20.5}>
      <meshBasicMaterial map={shadow} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh name="ripple" position={[-325,-51.5,21]}>
      <ringGeometry args={[20,22,48]} />
      <meshBasicMaterial transparent color="#9e36ff" opacity={0} depthWrite={false}/>
    </mesh>
  </>;
}

// Reuse the primary mesh and shader in a tightly cropped second camera.
// Only the rectangular image area is redrawn, at phone resolution.
function PhonePreview({ geometry, lighting, knot }: { geometry: BufferGeometry; lighting: Lighting; knot: Mesh }) {
  const preview = useMemo(() => {
    const target = new WebGLRenderTarget(258, 285, { samples: 0 });
    const camera = new OrthographicCamera(-110, 62, 152, -38, 1, 1200);
    camera.position.z = 600;
    const scene = new Scene();
    const material = new ShaderMaterial({ vertexShader: vertex, fragmentShader: violet, uniforms: { ...lighting } });
    const mesh = new Mesh(geometry, material);
    mesh.scale.setScalar(.65);
    scene.add(mesh);
    return { target, scene, camera, mesh, warmed: false };
  }, [geometry, lighting]);
  useEffect(() => () => {
    preview.target.dispose();
    preview.mesh.material.dispose();
  }, [preview]);
  useFrame(({ gl }) => {
    // Compile this pass once and resume when the handset starts entering.
    if (preview.warmed && knot.scale.x < .15) return;
    preview.warmed = true;
    preview.mesh.quaternion.copy(knot.quaternion);
    const current = gl.getRenderTarget();
    gl.setRenderTarget(preview.target);
    gl.render(preview.scene, preview.camera);
    gl.setRenderTarget(current);
  }, 0);
  return <mesh position={[0, 4, 16.5]}>
    <planeGeometry args={[172, 190]} />
    <shaderMaterial vertexShader={vertex} transparent uniforms={{ picture: { value: preview.target.texture } }}
      fragmentShader={`
        varying vec2 vUv;
        uniform sampler2D picture;
        void main() {
          vec4 c = texture2D(picture, vUv);
          c.a *= smoothstep(0., .19, vUv.y);
          gl_FragColor = c;
        }`}/>
  </mesh>;
}

export function Smartphone({ lighting, knot }: { lighting: Lighting; knot: Mesh }) {
  const body = useMemo(() => shell(rounded(179, 385, 28), 18, 4), []);
  const bezel = useMemo(() => shell(rounded(176, 381, 27), 1, 2), []);
  const face = useMemo(() => screen(172, 377, 25), []);
  const speaker = useMemo(() => screen(72, 5, 2), []);
  const port = useMemo(() => screen(23, 6, 3), []);
  const switchKey = useMemo(() => shell(rounded(5, 37, 2), 1, 1), []);
  const ui = useMemo(phoneSurface, []);
  useEffect(() => () => ui.dispose(), [ui]);
  return <>
    <mesh geometry={body}><Finish lighting={lighting} tint={[.36,.305,.41]} /></mesh>
    <mesh geometry={bezel} position-z={13}>
      <Finish lighting={lighting} tint={[.052,.043,.07]} />
    </mesh>
    <mesh name="phone-screen" geometry={face} position-z={16}>
      <meshBasicMaterial map={ui} toneMapped={false} />
    </mesh>
    <PhonePreview knot={knot} geometry={knot.geometry} lighting={lighting} />
    <mesh geometry={speaker} position={[0,185,16.5]}><meshBasicMaterial color="#080709" /></mesh>
    <group position={[0,-196.7,0]} rotation-x={Math.PI/2}>
      <mesh geometry={port}><meshBasicMaterial color="#09070b" /></mesh>
      {[-1,1].flatMap(side => [0,1,2,3,4].map(i =>
        <mesh key={side*10+i} position-x={side*(24+i*7.2)}>
          <circleGeometry args={[2.15,10]} /><meshBasicMaterial color="#140e19" />
        </mesh>))}
    </group>
    {[60, 9].map(y => <mesh key={y} geometry={switchKey} position={[94,y,0]} rotation-y={Math.PI/2}>
      <Finish lighting={lighting} tint={[.64,.54,.68]} />
    </mesh>)}
  </>;
}

function pointerShape() {
  const p = new Shape();
  p.moveTo(-52, 62);
  p.quadraticCurveTo(-60,67,-58,57);
  p.lineTo(-40,-36);
  p.quadraticCurveTo(-39,-45,-32,-39);
  p.lineTo(-10,-16);
  p.lineTo(19,-62);
  p.quadraticCurveTo(22,-66,27,-63);
  p.lineTo(40,-55);
  p.quadraticCurveTo(45,-52,41,-47);
  p.lineTo(11,-2);
  p.lineTo(45,4);
  p.quadraticCurveTo(55,6,46,12);
  p.closePath();
  return p;
}

export function CursorModel({ lighting }: { lighting: Lighting }) {
  const [base, inset, face] = useMemo(() => {
    const shape = pointerShape();
    return [shell(shape, 13, 8), shell(shape, 1, 4), shell(shape, 2, 2.5)];
  }, []);
  return <>
    <mesh geometry={base}>
      <Finish lighting={lighting} tint={[.64,.46,.72]} />
    </mesh>
    <mesh geometry={inset} position-z={14}>
      <Finish lighting={lighting} tint={[.15,.045,.24]} />
    </mesh>
    <mesh geometry={face} position-z={18} scale={.94}>
      <shaderMaterial uniforms={{ ...lighting }} vertexShader={vertex} fragmentShader={pointerGlass} />
    </mesh>
  </>;
}
