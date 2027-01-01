// Centre lines in camera space. WebGL and the CPU fallback use the same
// animated 3D points. Each path occupies a contiguous range of vertices.
export type Motion = {
  reveal: number; exit: number; target: number; x: number; y: number;
};

const { sin, cos, PI, min, max } = Math;
const TAU = PI * 2;
const periods = [8.8, 7.4, 9.1, 8.2, 6.9];
const depth = [3.4, 4.6, 3.8, 5.2, 4.2];
const clamp = (n: number) => min(1, max(0, n));
const ramp = (n: number) => { const x = clamp(n); return x*x*(3-2*x); };
const mix = (a:number,b:number,k:number) => a+(b-a)*k;

export class Sculpture {
  paths: number;
  samples: number;
  points: Float32Array;
  energy: Float32Array;
  line: number;
  clock = 0;
  hover = 0;
  px = 0;
  py = 0;
  glow = 0;
  dark = 0;
  aspect = 1;
  cameraZ = 5.95;
  visible = false;
  constructor(public id: number, public motion: Motion, lite: boolean, dark: boolean) {
    this.paths = (lite ? [24,14,28,22,72] : [28,16,30,22,82])[id];
    this.samples = (lite ? [33,33,57,85,2] : [49,49,89,129,2])[id];
    this.points = new Float32Array(3*this.paths*this.samples);
    this.energy = new Float32Array(this.paths*this.samples);
    this.line = [1.33,2.17,1.08,1.04,3.35][id];
    this.dark = Number(dark);
  }
  update(delta:number, night:boolean, still:boolean) {
    const { motion:m, id, paths, samples, energy, points } = this;
    const k = still ? 1 : 1-Math.exp(-6.2*delta);
    this.dark = mix(this.dark,Number(night),k);
    this.hover = mix(this.hover,still ? 0 : m.target,k);
    this.px = mix(this.px,m.x,k);
    this.py = mix(this.py,m.y,k);
    const h=this.hover, px=this.px*h, py=this.py*h;
    const reveal=still ? 1 : m.reveal, out=still ? 0 : m.exit;
    if (!still) this.clock += delta*(1+h*.26);
    const t=this.clock, phase=t*TAU/periods[id]+id*1.31;
    const breath=ramp(.5+.5*sin(phase));
    const lift=breath*.68+h*.44;
    const z0=lift-.51-(1-reveal)*depth[id]-out*(1.4+.2*id);
    const ax=py*.15+sin(phase)*.055+(1-reveal)*(id%2 ? -.35 : .41);
    const ay=px*.19+cos(phase*.8)*.073+out*.25+(1-reveal)*(id%2 ? .4 : -.36);
    const cx=cos(ax),sx=sin(ax),cy=cos(ay),sy=sin(ay);
    const drift=sin(phase*1.4)*.055-(1-reveal)*.6;
    const spread=.86+.21*breath+.17*h;
    const fit=min(1,this.aspect/[1.06,1.09,1.23,1.25,1.06][id]);
    this.glow=clamp(.34+lift*.53-out*.4);
    let clearance = -5.95;
    for (let j=0;j<paths;j++) {
      const a=j/(paths-1);
      const layer=ramp((reveal-a*.58)/.42);
      const angle=id===4 ? TAU*j/paths+t*.054 :
        id===1 ? .34-a*.64+sin(phase+a)*.055+h*.08*a :
        -.26+(1-a)*(1.89+.2*sin(phase)+.32*h)+.095*sin(t*.37+a);
      const ca=cos(angle),sa=sin(angle);
      const fan=.34+.66*reveal;
      const halfW=id===1 ? .39+.35*a : (.51+a*.87)*(.36+.64*layer);
      const halfH=id===1 ? .72+.64*a : halfW;
      const corner=halfW*(id===1?.24:.205);
      for(let i=0;i<samples;i++) {
        const u=i/(samples-1), index=j*samples+i;
        let x=0,y=0,z=0,power=0,draw=layer;
        if(id<2) {
          const side=i===samples-1 ? 0 : Math.floor(u*4);
          // Rounded corners joined by straight spans, including the seam.
          const f=i===samples-1 ? 0 : min(1,(u*4-side)*(samples-1)/(samples-5));
          const theta=(side+f)*PI*.5;
          const dx=(side===0||side===3?1:-1)*(halfW-corner)+cos(theta)*corner;
          const dy=(side<2?1:-1)*(halfH-corner)+sin(theta)*corner;
          x=dx*ca-dy*sa;
          y=dx*sa+dy*ca;
          z=(a-.78)*2.02*spread+.08*sin(phase+a*4)-(1-layer)*1.6;
          if(id===1){
            x+=(-1.87+2.7*a)*fan*(.99+lift*.08);
            y+=-.48+.6*a+.08*sin(t+a*4);
            z+=dx*.23*(1-h)+dy*.085;
          }
          power=.08+.64*a+.155*sin(u*TAU-phase+a)+.2*h*a;
        } else if(id===2) {
          const f=u*2-1;
          const wave=sin(f*(3.95+.28*sin(phase))-.62+.72*sin(t*.58)-a*2.01);
          const ripple=Math.exp(-8*(f-px)*(f-px))*h;
          x=f*2.25;
          y=(a-.54)*1.54+f*.35+(.36+.25*a)*wave+.095*sin(f*4.9+t*.38+a*3)+ripple*.28*cos(f*9-t*3);
          z=wave*.23+(a-.55)*.46*spread+ripple*.37;
          power=.26+.54*a+.11*wave+ripple*.23;
          draw=ramp((reveal-u*.74-a*.12)*7.15);
        } else if(id===3){
          const b=u*TAU;
          x=(2.1+.085*a)*cos(b);
          y=.93*sin(2*b)+(a-.5)*1.02+.055*sin(t+b*2);
          z=.34*sin(b)*spread+.045*(a-.5)+cos(b)*.15*sin(phase);
          power=.32+.25*a+.16*sin(b*2-t*1.16)+.14*sin(t+b)+.16*cos(b*2);
          draw=ramp((reveal-u*.76-(1-a)*.09)*6.68);
        } else {
          const pulse=.5+.5*cos(angle*6-t*1.55);
          const peak=.5+.5*sin(j*2.18+t*1.29);
          const near=h*Math.pow(max(0,sa*this.px+ca*this.py),3);
          const r=.92+i*(.35+.24*pulse+.26*peak+.19*near)*layer;
          x=sa*r; y=ca*r;
          z=(pulse-.5)*.39*spread+peak*.16+near*.18;
          power=.27+.24*pulse+.3*peak+.14*i+near*.23;
          draw=layer;
        }
        const xx=x*cy+z*sy, zz=z*cy-x*sy;
        points[3*index]=xx*fit;
        points[3*index+1]=(y*cx-zz*sx+drift)*fit;
        points[3*index+2]=(y*sx+zz*cx)*fit+z0;
        // Allow for the closest point of a tilted object, including the
        // radial peaks. Ease the camera back just before a viewport edge.
        const extent=max(Math.abs(points[3*index])/this.aspect, Math.abs(points[3*index+1]));
        if(draw>.01)clearance=max(clearance,points[3*index+2]+3.066*extent-5.95);
        energy[index]=draw<.01 ? -1 : clamp(power*.91+.16*lift+.08*h-.18*out)*draw;
      }
    }
    this.cameraZ=5.95+.5*(clearance+Math.sqrt(clearance*clearance+.036));
  }
}
