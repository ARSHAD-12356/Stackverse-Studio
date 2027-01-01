import { useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh,
  PerspectiveCamera, Scene, ShaderMaterial, Vector2 } from 'three';
import type { Stage, View } from './index';

// Expand a 3D centre line in the local camera's image plane. The two edge
// vertices share a tangent, so thin lines remain legible at fractional DPR.
const vertexShader = `
  attribute vec3 tangent3;
  attribute float edge;
  attribute float power;
  uniform vec2 viewport;
  uniform float weight;
  varying float brightness, distanceToLine, widthPx;
  void main() {
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    vec4 q = projectionMatrix * modelViewMatrix * vec4(position + tangent3, 1.);
    vec2 d = (q.xy / q.w - p.xy / p.w) * viewport;
    vec2 normal = vec2(-d.y, d.x) / max(.00001,length(d));
    widthPx = .5 * weight * clamp(5.8 / p.w, .6, 1.32);
    distanceToLine = edge * (widthPx + .72);
    p.xy += normal * distanceToLine * 2. * p.w / viewport;
    gl_Position = p;
    brightness = power;
  }`;

const fragmentShader = `
  varying float brightness, distanceToLine, widthPx;
  uniform float night, glow;
  void main() {
    if (brightness < 0.) discard;
    float d = abs(distanceToLine);
    float coverage = 1. - smoothstep(widthPx-.64, widthPx+.6, d);
    if (coverage < .04) discard;
    float k = clamp(brightness + glow*.09, 0., 1.);
    vec3 light = mix(vec3(.33,.015,.71), vec3(.76,.24,.99), k);
    vec3 dark = mix(vec3(.58,.03,1.), vec3(.90,.43,1.), k);
    dark = mix(dark, vec3(1.,.93,1.), smoothstep(.68,1.,k));
    gl_FragColor = vec4(mix(light,dark,night), coverage*(.74+.26*smoothstep(0.,.55,k)));
  }`;

function createView(view: View) {
  const { model } = view;
  const { samples, paths } = model;
  const n=samples*paths;
  const positions=new BufferAttribute(new Float32Array(n*6),3).setUsage(DynamicDrawUsage);
  const tangent=new BufferAttribute(new Float32Array(n*6),3).setUsage(DynamicDrawUsage);
  const power=new BufferAttribute(new Float32Array(n*2),1).setUsage(DynamicDrawUsage);
  const edges=new Float32Array(n*2);
  const indices:number[]=[];
  for(let i=0;i<n;i++){
    const v=i*2;
    edges[v]=-1;edges[v+1]=1;
    if((i+1)%samples)indices.push(v,v+1,v+2,v+1,v+3,v+2);
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',positions);
  geometry.setAttribute('tangent3',tangent);
  geometry.setAttribute('edge',new BufferAttribute(edges,1));
  geometry.setAttribute('power',power);
  geometry.setIndex(indices);
  const uniforms={
    viewport:{ value:new Vector2() }, weight:{value:0},
    night:{value:1}, glow:{value:0},
  };
  const material=new ShaderMaterial({
    vertexShader,fragmentShader,uniforms,transparent:true,depthTest:true,depthWrite:true,side:DoubleSide,
  });
  material.forceSinglePass=true;
  const mesh=new Mesh(geometry,material);
  mesh.frustumCulled=false; // Culling is per DOM viewport, before any geometry work.
  const scene=new Scene();
  scene.add(mesh);
  const camera=new PerspectiveCamera(38,1,.1,40);
  camera.position.z=5.95;
  function update(dt:number, night:boolean) {
    model.update(dt,night,false);
    const p=model.points;
    for(let i=0;i<n;i++){
      const offset=i*3, a=i%samples===0?offset:offset-3, b=(i+1)%samples===0?offset:offset+3;
      for(let e=i*2;e<i*2+2;e++){
        positions.setXYZ(e,p[offset],p[offset+1],p[offset+2]);
        tangent.setXYZ(e,p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]);
        power.setX(e,model.energy[i]);
      }
    }
    positions.needsUpdate=tangent.needsUpdate=power.needsUpdate=true;
    camera.position.z=model.cameraZ;
    if(camera.aspect!==model.aspect) {
      camera.aspect=model.aspect;
      camera.updateProjectionMatrix();
    }
    uniforms.viewport.value.set(view.w,view.h);
    uniforms.weight.value=model.line*Math.max(.83,Math.min(view.h/240,1.26));
    uniforms.night.value=model.dark;
    uniforms.glow.value=model.glow;
  }
  return { scene,camera,view,update, dispose(){geometry.dispose();material.dispose();} };
}

function Gallery({stage}:{stage:Stage}){
  const {gl, invalidate, setDpr} = useThree();
  const views=useMemo(()=>stage.views.map(createView),[stage]);
  const quality=useRef({dpr:stage.dpr,time:0,frames:0});
  useEffect(()=>{
    stage.invalidate=invalidate;
    const canvas=gl.domElement;
    canvas.addEventListener('webglcontextlost',stage.fallback);
    invalidate();
    return ()=>{
      canvas.removeEventListener('webglcontextlost',stage.fallback);
      views.forEach(v=>v.dispose());
    };
  },[gl,stage,invalidate,views]);
  useFrame(({size},dt)=>{
    const active=stage.playing();
    const delta=Math.min(.052,dt);
    const perf=quality.current;
    if(active&&dt<.2){
      perf.time+=dt; perf.frames++;
      if(perf.time>2.2){
        const fps=perf.frames/perf.time;
        const dpr=Math.min(stage.dpr,Math.max(1,perf.dpr+(fps<34?-.25:fps>55?.15:0)));
        if(dpr!==perf.dpr)setDpr(dpr);
        perf.dpr=dpr;perf.time=perf.frames=0;
      }
    }
    gl.autoClear=false;
    gl.setScissorTest(false);
    gl.setViewport(0,0,size.width,size.height);
    gl.clear();
    gl.setScissorTest(true);
    for(const item of views){
      const {view}=item;
      if(!view.model.visible||!view.w||!view.h)continue;
      item.update(delta,stage.night);
      const bottom=size.height-view.y-view.h;
      gl.setViewport(view.x,bottom,view.w,view.h);
      gl.setScissor(view.x,bottom,view.w,view.h);
      gl.render(item.scene,item.camera);
    }
    gl.setScissorTest(false);
    if(active)invalidate();
  },1);
  return null;
}

export function mount(stage:Stage){
  const root=createRoot(stage.host,{onUncaughtError:stage.fallback});
  root.render(<Canvas flat dpr={stage.dpr} frameloop="demand"
    gl={{antialias:false,alpha:true,powerPreference:'low-power'}}>
    <Gallery stage={stage}/>
  </Canvas>);
  return ()=>root.unmount();
}
