import { Sculpture } from './model';
import type { Motion } from './model';

export interface View {
  model: Sculpture; slot: HTMLElement;
  x:number; y:number; w:number; h:number;
}
export interface Stage {
  host: HTMLElement; views: View[]; night: boolean; dpr: number;
  playing: ()=>boolean; invalidate: ()=>void; fallback: ()=>void;
}

// Project the very same centre lines on devices without WebGL. Reduced
// motion draws one still frame and repaints only on layout/theme changes.
function software(stage:Stage, still:boolean) {
  const canvas=document.createElement('canvas');
  stage.host.replaceChildren(canvas);
  const ctx=canvas.getContext('2d')!;
  const dpr=Math.min(stage.dpr,1.45);
  let raf=0, previous=0;
  function paint(now:number){
    raf=0;
    if(!still&&now-previous<33&&stage.playing())return wake();
    const width=Math.round(stage.host.clientWidth*dpr),height=Math.round(stage.host.clientHeight*dpr);
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;
      canvas.height=height;
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    for(const {model:m,x,y,w,h} of stage.views){
      if(!m.visible||!h)continue;
      m.update(Math.min(.055,(now-previous)/1000),stage.night,still);
      ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
      ctx.lineJoin='round';
      const p=m.points;
      for(let j=0;j<m.paths;j++){
        ctx.beginPath();
        let count=0, sum=0;
        for(let i=0;i<m.samples;i++){
          const n=j*m.samples+i;
          if(m.energy[n]<0)continue;
          const zoom=1.452*h/(m.cameraZ-p[n*3+2]);
          const xx=x+w*.5+zoom*p[n*3],yy=y+h*.5-zoom*p[n*3+1];
          if(count)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy);
          count++;sum+=m.energy[n];
        }
        if(count<2)continue;
        const light=sum/count;
        ctx.lineWidth=m.line*Math.max(.8,Math.min(h/240,1.25));
        ctx.strokeStyle='hsl('+(266+light*24)+' 100% '+(32+light*26+m.dark*(14+light*13))+'%)';
        ctx.stroke();
      }
      ctx.restore();
    }
    previous=now;
    if(!still&&stage.playing())wake();
  }
  function wake(){ if(!raf)raf=requestAnimationFrame(paint); }
  stage.invalidate=wake;
  wake();
  return ()=>{cancelAnimationFrame(raf);canvas.remove();};
}

export function attach(host:HTMLElement,slots:HTMLElement[],motions:Motion[],still:boolean) {
  const root=document.documentElement;
  const lite=innerWidth<=768||navigator.hardwareConcurrency<=4;
  const isDark=()=>root.dataset.studioTheme==='dark';
  const views=slots.map((slot,i)=>({
    slot,model:new Sculpture(Number(slot.dataset.sculpture),motions[i],lite,isDark()),x:0,y:0,w:0,h:0,
  }));
  let closed=false,failed=false;
  let dispose:(()=>void)|undefined;
  const stage:Stage={
    host,views,night:isDark(),dpr:Math.min(devicePixelRatio,lite?1.25:1.75),
    playing:()=>!closed&&!document.hidden&&views.some(v=>v.model.visible),
    invalidate:()=>{},
    fallback:()=>{
      if(closed||failed)return;
      failed=true;
      requestAnimationFrame(()=>{
        if(closed)return;
        dispose?.();
        dispose=software(stage,still);
      });
    },
  };
  const measure=()=>{
    const base=host.getBoundingClientRect();
    views.forEach(v=>{
      const r=v.slot.getBoundingClientRect();
      v.x=Math.round(r.left-base.left);
      v.y=Math.round(r.top-base.top);
      v.w=Math.round(r.width);v.h=Math.round(r.height);
      v.model.aspect=v.w/Math.max(1,v.h);
    });
    stage.invalidate();
  };
  const refresh=()=>{stage.night=isDark();stage.invalidate();};
  const theme=new MutationObserver(refresh);
  theme.observe(root,{attributeFilter:['data-studio-theme']});
  const resize=new ResizeObserver(measure);
  const io=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      const view=views.find(v=>v.slot===entry.target)!;
      view.model.visible=entry.isIntersecting;
    });
    stage.invalidate();
  },{rootMargin:'65px 0px'});
  document.addEventListener('visibilitychange',refresh);
  resize.observe(host);
  views.forEach(({slot})=>{resize.observe(slot);io.observe(slot);});
  measure();
  if(still||!window.WebGL2RenderingContext)stage.fallback();
  else import('./canvas').then(({mount})=>{if(!closed)dispose=mount(stage);}).catch(stage.fallback);
  return ()=>{
    closed=true;
    resize.disconnect();io.disconnect();theme.disconnect();
    document.removeEventListener('visibilitychange',refresh);
    dispose?.();
  };
}
