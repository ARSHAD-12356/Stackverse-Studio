'use client';

import Image from 'next/image';
import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid, List, Check, Menu } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { templates, type Template } from '@/config/templates';

function Waves() {
  return (
    <svg className="sv-waves" aria-hidden="true" viewBox="0 0 1440 740" preserveAspectRatio="none">
      {Array.from({length:31}, (_, i) => (
        <path key={i} d={'M-30 '+(160+i*19)+' C 550 '+(440+i*17)+' 830 '+(-160+i*32)+' 1510 '+(-44+i*30)}/>
      ))}
      {[[54,224],[201,80],[53,624],[456,45],[742,160],[819,525],[657,638],[1020,35],[1340,88],[1180,620],[1394,496]].map(([x,y]) =>
        <g key={x}><circle cx={x} cy={y} r={7} opacity=".12"/><circle cx={x} cy={y} r={2.4}/></g>
      )}
    </svg>
  );
}

function DevicePreview({ template }: { template: Template }) {
  const reduced = useReducedMotion();
  return (
    <a className="sv-devices" href={'/demo/'+template.slug} target="_blank" rel="noopener noreferrer"
      aria-label={'Open '+template.name+' in a new tab'}>
      <AnimatePresence initial={false}>
      <motion.div className="sv-device-group" key={template.slug} initial={reduced ? false : {opacity:.45, y:12}}
        animate={{opacity:1,y:0}} transition={{duration:.45,ease:'easeOut'}}>
        <div className="sv-browser">
          <div className="sv-browser-bar" aria-hidden="true"><i/><i/><i/><b/><Menu size={17}/></div>
          <Image src={template.preview} width={1080} height={675} priority unoptimized alt={template.name+' desktop preview'}/>
        </div>
        <div className="sv-phone">
          <Image src={template.mobilePreview} width={390} height={844} priority unoptimized alt={template.name+' phone preview'}/>
        </div>
        <svg className="sv-pointer" viewBox="0 0 100 110" aria-hidden="true">
          <defs>
            <linearGradient id="pointer-fill" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#e7adff"/><stop offset=".35" stopColor="#b231ff"/><stop offset=".76" stopColor="#6600df"/><stop offset="1" stopColor="#330082"/>
            </linearGradient>
          </defs>
          <path d="M10 9Q7 1 16 6L90 45Q97 51 88 54L61 61L81 88Q85 94 78 98L65 105Q60 107 57 102L40 74L22 94Q16 98 16 90Z"
            fill="url(#pointer-fill)" stroke="#e6c2ff" strokeWidth="3"/>
        </svg>
      </motion.div>
      </AnimatePresence>
    </a>
  );
}

export function Cover() {
  const [index,setIndex] = useState(0);
  const template = templates[index];
  return (
    <section className="sv-hero" aria-label="Real estate website showcase">
      <Waves/>
      <div className="sv-width">
        <div className="sv-hero-main">
          <div className="sv-copy">
            <h1>Discover Your<br/>Next Real Estate<br/><em>Website.</em></h1>
            <p>Explore premium website designs for real estate developers, agencies, and property brands.</p>
            <div className="sv-actions">
              <a href="#templates" className="sv-btn">Explore Templates <ArrowUpRight size={23}/></a>
              <a href={'/demo/'+template.slug} target="_blank" rel="noopener noreferrer" className="sv-text-link">
                Live Preview <ArrowRight size={24}/>
              </a>
            </div>
          </div>
          <div className="sv-stage" data-slide={index}><DevicePreview template={template}/></div>
        </div>
        <div className="sv-carousel">
          <span className="sv-current" aria-live="polite">
            <i aria-hidden="true"/><b>{String(index+1).padStart(2,'0')} / {String(templates.length).padStart(2,'0')}</b>
            <span>{template.name}</span>
          </span>
          <button aria-label="Previous image" onClick={()=>setIndex((index+templates.length-1)%templates.length)}><ArrowLeft size={20}/></button>
          <button aria-label="Next image" onClick={()=>setIndex((index+1)%templates.length)}><ArrowRight size={20}/></button>
        </div>
      </div>
    </section>
  );
}

export function Collection({ standalone=false }:{ standalone?:boolean }) {
  const [list,setList]=useState(false);
  const Title=standalone?'h1':'h2';
  return <section id="templates" className="sv-collection sv-width">
    <div className="sv-section-head">
      <Title>Template <em>Collection</em></Title>
      <div className="sv-switch" role="group" aria-label="Template display">
        <button aria-label="Grid view" aria-pressed={!list} onClick={()=>setList(false)}><LayoutGrid size={19}/></button>
        <button aria-label="List view" aria-pressed={list} onClick={()=>setList(true)}><List size={21}/></button>
      </div>
    </div>
    <div className="sv-cards" data-list={list}>
      {templates.map(t=><article key={t.slug}>
        <a href={'/demo/'+t.slug} target="_blank" rel="noopener noreferrer" aria-label={'Live preview of '+t.name+' (opens in a new tab)'}>
          <div className="sv-shot">
            <Image unoptimized src={t.preview} alt={t.name+' homepage preview'} width={1080} height={675} loading="eager"/>
          </div>
          <div className="sv-info">
            <span className="sv-category">{t.category}</span>
            <h3>{t.name}</h3>
            <p>{t.summary}</p>
            <ul>{t.highlights.map(x=><li key={x}><Check size={14}/>{x}</li>)}</ul>
            <span className="sv-live">Live Preview <ArrowUpRight size={17}/></span>
          </div>
        </a>
      </article>)}
    </div>
  </section>
}
