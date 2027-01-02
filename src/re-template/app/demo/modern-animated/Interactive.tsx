'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Minus, Pause, Play, Plus } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { heroFilm, plots } from '@/config/client';
import { Details, Picture, count } from '@/components/demo/Tools';

export function Motion(){
  useEffect(()=>{
    gsap.registerPlugin(ScrollTrigger);
    const media=gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      gsap.from('[data-title]',{yPercent:107,stagger:.12,duration:.85,ease:'power3.out'});
      gsap.from('[data-enter]',{y:16,opacity:0,delay:.2,stagger:.18,duration:.7});
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el=>{
        gsap.from(el,{y:45,opacity:0,duration:.8,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 95%',once:true}});
      });
      gsap.from('[data-mask]',{clipPath:'inset(10% 14%)',ease:'none',
        scrollTrigger:{trigger:'[data-mask]',start:'top bottom',end:'top 30%',scrub:.5}});
      gsap.fromTo('[data-parallax]',{yPercent:-7},{yPercent:7,ease:'none',
        scrollTrigger:{trigger:'[data-mask]',start:'top bottom',end:'bottom top',scrub:true}});
      gsap.to('.m-reel',{yPercent:13,ease:'none',scrollTrigger:{trigger:'.m-hero',start:'top top',end:'bottom top',scrub:true}});
    });
    return ()=>media.revert();
  },[]);
  return null;
}

export function Reel(){
  const ref=useRef<HTMLVideoElement>(null);
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);
  const [auto,setAuto]=useState(false);
  useEffect(()=>{
    const video=ref.current!;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    function update(){
      setAuto(!media.matches);
      if(media.matches)video.pause();
      else video.play().catch(()=>setPlaying(false));
    }
    update();
    media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[]);
  return <>
    <div className="m-reel" style={{backgroundImage:'url('+heroFilm.poster+')'}}>
      <video ref={ref} muted autoPlay={auto} loop playsInline preload="none"
        src={heroFilm.src} poster={heroFilm.poster} aria-hidden="true"
        onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
        onError={()=>setFailed(true)} hidden={failed}/>
    </div>
    {!failed && <button className="m-pause" aria-label={playing?'Pause video':'Play video'}
      onClick={()=>{const video=ref.current!;if(video.paused)video.play().catch(()=>setPlaying(false));else video.pause()}}>
      <span>{playing?'Pause':'Play'} film</span>
      <span className="round">{playing?<Pause size={16} fill="currentColor"/>:<Play size={16} fill="currentColor"/>}</span>
    </button>}
  </>
}

export function Explorer(){
  const [index,select]=useState(0);
  const current=plots[index];
  return <div className="m-explorer">
    <div className="m-scape" key={current.name}><Picture photo={current.image}/></div>
    <div>{plots.map((p,i)=><div key={p.name} className="m-place">
      <button aria-expanded={i===index} aria-disabled={i===index} aria-controls={'place-'+i} onClick={()=>select(i)}>
        <span>{count(i+1)}</span>{p.name}{i===index?<Minus/>:<Plus/>}
      </button>
      <div hidden={i!==index} id={'place-'+i}>
        <p>{p.description}</p>
        <ul>{p.features.map(f=><li key={f}>{f}</li>)}</ul>
        <Details className="m-line" project={p}>View sizes <ArrowUpRight size={17}/></Details>
      </div>
    </div>)}</div>
  </div>
}
