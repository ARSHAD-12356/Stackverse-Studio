'use client';

import { useState, useRef, useEffect, useId, type ReactNode } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Expand, Menu, Play, X } from 'lucide-react';
import { company, projects, type Photo, type Project } from '@/config/client';

export const count = (n:number)=>String(n).padStart(2,'0');

export function Picture({photo,hero=false,sizes='(max-width: 740px) 100vw, 50vw'}:{photo:Photo;hero?:boolean;sizes?:string}){
  return <Image alt={photo.alt} src={photo.src} fill quality={hero?90:85} sizes={hero?'100vw':sizes} priority={hero} className="object-cover"/>;
}

export function Logo() {
  return <a href="#top" aria-label={company.short+' home'} className="dns-logo"><Image src={company.logo} width={480} height={186} alt={company.short} unoptimized priority/></a>
}

export function MenuLinks({links,label='Menu'}:{links:string[][];label?:string}){
  const [open,toggle]=useState(false);
  const id=useId();
  const button=useRef<HTMLButtonElement>(null);
  return <div className="dns-menu" onKeyDown={e=>{if(e.key==='Escape'){toggle(false);button.current?.focus()}}}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}}>
    <button ref={button} aria-label={open?'Close menu':'Open menu'} aria-controls={id} aria-expanded={open} onClick={()=>toggle(!open)}>
      {open?<X/>:<Menu/>}<span>{label}</span>
    </button>
    <nav id={id} data-open={open} aria-label="Site">{links.map(([key,text])=><a key={key} href={'#'+key} onClick={()=>toggle(false)}>{text}</a>)}</nav>
  </div>
}

function Popup({label,close,children,step}:{label:string;close:()=>void;children:ReactNode;step?:(by:number)=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={ref} className={step?'viewbox':'project-dialog'} aria-label={label} onCancel={close}
    onClick={e=>{if(e.target===ref.current)close()}}
    onKeyDown={e=>{if(step && e.target instanceof HTMLButtonElement){
      if(e.key==='ArrowRight')step(1);
      if(e.key==='ArrowLeft')step(-1);
    }}}>
    <button className="round popup-close" onClick={close} aria-label="Close"><X size={21}/></button>
    {children}
  </dialog>
}

export function Details({project,children,className=''}:{project:Project;children:ReactNode;className?:string}){
  const [visible,setVisible]=useState(false);
  return <>
    <button className={className} onClick={()=>setVisible(true)} aria-label={'View details for '+project.name}>{children}</button>
    {visible && <Popup close={()=>setVisible(false)} label={project.name+' details'}>
      <div className="detail-image"><Picture photo={project.image}/></div>
      <div className="detail-body">
        <small>{project.location}</small>
        <h2>{project.name}</h2>
        <p>{project.description}</p>
        <h3>{project.kind==='Plots'?'Residential plot sizes':'Apartment layouts'}</h3>
        <ul>{project.formats.map(format=><li key={format}>{format}</li>)}</ul>
        <h3>Planned amenities</h3>
        <p>{project.features.join(' · ')}</p>
        <h3>Nearby</h3>
        <Destinations project={project}/>
        <p className="demo-note">Indicative plans only. Confirm sizes and availability before booking.</p>
        <button className="visit-link" onClick={()=>{
          setVisible(false);
          window.dispatchEvent(new CustomEvent('visit-project',{detail:project.name}));
          requestAnimationFrame(()=>document.getElementById('visit')?.scrollIntoView());
        }}>Plan a site visit <ArrowUpRight size={18}/></button>
      </div>
    </Popup>}
  </>
}

export function Gallery({items}:{items:Photo[]}){
  const [index,setIndex]=useState<number|null>(null);
  const step=(n:number)=>setIndex(prev=>((prev??0)+n+items.length)%items.length);
  const active=index!==null && items[index];
  return <>
    <div className="photo-grid">
      {items.map((item,i)=><button key={item.src} onClick={()=>setIndex(i)} aria-label={(item.video?'Play ':'Enlarge ')+item.alt}>
        <Picture photo={item}/><span className="round">{item.video?<Play size={20} fill="currentColor"/>:<Expand size={18}/>}</span>
        {item.video && <strong>Watch film</strong>}
      </button>)}
    </div>
    {active && <Popup step={step} label="Project gallery" close={()=>setIndex(null)}>
      <figure>
        <div className="view-media">
          {active.video?<video key={active.video} controls muted autoPlay playsInline src={active.video} poster={active.src} aria-label={active.alt}/>:<Image fill unoptimized src={active.src} alt={active.alt} className="object-contain"/>}
        </div>
        <figcaption>
          <button onClick={()=>step(-1)} className="round" aria-label="Previous"><ArrowLeft/></button>
          <span aria-live="polite">{count((index??0)+1)} / {count(items.length)} · {active.alt}</span>
          <button onClick={()=>step(1)} className="round" aria-label="Next"><ArrowRight/></button>
        </figcaption>
      </figure>
    </Popup>}
  </>
}

export function Destinations({project}:{project:Project}){
  return <dl className="destinations">
    {project.nearby.map(([place,value])=><div key={place}><dt>{place}</dt><dd>{value}</dd></div>)}
  </dl>
}

export function Locations({options=projects}:{options?:Project[]}){
  const [name,setName]=useState(options[0].name);
  const active=options.find(p=>p.name===name)!;
  return <div className="location-info">
    <label className="location-picker">
      <select aria-label="Choose location" value={name} onChange={e=>setName(e.target.value)}>
        {options.map(p=><option key={p.name}>{p.name}</option>)}
      </select>
      <ChevronDown size={20}/>
    </label>
    <p>{active.location}</p>
    <Destinations project={active}/>
    <small>Travel times and distances are approximate.</small>
  </div>
}

function localDate(){
  const day=new Date();
  return day.getFullYear()+'-'+count(day.getMonth()+1)+'-'+count(day.getDate());
}
export function VisitForm({initial=projects[0]}:{initial?:Project}){
  const [project,choose]=useState(initial.name);
  const [preview,setPreview]=useState('');
  const [min,setMin]=useState('');
  useEffect(()=>{
    setMin(localDate());
    function selectProject(e:Event){choose((e as CustomEvent<string>).detail);setPreview('')}
    window.addEventListener('visit-project',selectProject);
    return ()=>window.removeEventListener('visit-project',selectProject);
  },[]);
  return <form className="visit" onSubmit={e=>{
    e.preventDefault();
    const form=e.currentTarget;
    const date=(form.elements.namedItem('visit-date') as HTMLInputElement);
    date.min=localDate();
    if(!form.reportValidity())return;
    const fmt = new Date(date.value+'T12:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
    setPreview(project+' · '+fmt);
  }}>
    <fieldset hidden={!!preview}>
      <label>Full name<input required type="text" minLength={2} maxLength={70} pattern=".*\S.*" autoComplete="name" placeholder="Your name"/></label>
      <label>Phone number<input required type="tel" inputMode="tel" autoComplete="tel" pattern="[+]?(?:[0-9] *){7,15}" maxLength={20} title="Enter 7 to 15 digits" placeholder="+91 00000 00000"/></label>
      <label>Project<select value={project} onChange={e=>choose(e.target.value)}>{projects.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
      <label>Preferred date<input type="date" id="visit-date" min={min} required/></label>
      <button type="submit" className="visit-link">Preview site visit <ArrowRight size={19}/></button>
    </fieldset>
    {preview && <div role="status" className="visit-result">
      <Check size={28}/><h3>Visit preview</h3><p>{preview}</p>
      <p>Nothing has been sent or booked.</p>
      <button type="button" onClick={()=>setPreview('')}>Edit details</button>
    </div>}
    <p className="demo-note">Demo only. Your details stay on this page.</p>
  </form>
}

export function Office(){
  return <address><a href={'mailto:'+company.email}>{company.email}</a><p>{company.office}</p></address>
}
