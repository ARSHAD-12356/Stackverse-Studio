'use client';

import { ArrowUp, ArrowUpRight, Mail, MessageCircle, Moon, Phone, Sun, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { studio } from '@/config/templates';

function Brand({ white = false }: { white?: boolean }) {
  const pathname = usePathname();
  return (
    <Link href={pathname === '/' ? '#home' : '/'} aria-label="Stackverse Studio home" className="studio-logo">
      <Image src={white ? studio.logoWhite : studio.logo} width={1339} height={361}
        alt={studio.name} unoptimized loading="eager" />
    </Link>
  );
}

const chat = 'https://wa.me/' + studio.whatsapp + '?text=' +
  encodeURIComponent('Hello Stackverse Studio, I’d like to discuss a real estate website.');

function ContactButton({ onOpen }: { onOpen?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  return <>
    <button className="sv-btn" onClick={() => { onOpen?.(); ref.current?.showModal(); }}>
      Get Your Website <span><ArrowUpRight size={21} /></span>
    </button>
    <dialog className="sv-contact" ref={ref} aria-label="Contact Stackverse Studio"
      onClick={e => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      <section>
        <button aria-label="Close contact options" onClick={() => ref.current?.close()}><X/></button>
        <div className="sv-wordmark">
          <Image src={studio.logo} alt={studio.name} width={1339} height={361} unoptimized loading="eager"/>
          <Image src={studio.logoWhite} alt={studio.name} width={1339} height={361} unoptimized loading="eager"/>
        </div>
        <h2>Let’s talk about your <em>website.</em></h2>
        <p>Tell us about your project and the design you have in mind.</p>
        <a href={'mailto:'+studio.email+'?subject=Real%20estate%20website'}><Mail size={20} />{studio.email}<ArrowUpRight size={18}/></a>
        <a href={'tel:+'+studio.whatsapp}><Phone size={20} />{studio.phone}<ArrowUpRight size={18}/></a>
        <a href={chat} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} />Chat on WhatsApp<ArrowUpRight size={18}/></a>
      </section>
    </dialog>
  </>;
}

const themeKey = 'stackverse-studio-theme';

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [compact, setCompact] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    try { setDark(localStorage.getItem(themeKey) === 'dark'); } catch { /* Private browsing */ }
    function scroll() { setCompact(window.scrollY > 72); }
    scroll();
    window.addEventListener('scroll', scroll, { passive:true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') { setOpen(false); menu.current?.focus(); }
    }
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      window.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  function toggleTheme() {
    setDark(!dark);
    try { localStorage.setItem(themeKey, dark ? 'light' : 'dark'); } catch { /* Continue without persistence */ }
  }

  return (
    <header ref={header} className="sv-top" data-compact={compact} data-dark={dark} data-menu={open}>
      <div className="sv-bar" onClick={e => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}>
        <Brand white={dark} />
        <nav aria-label="Main" id="svnav" data-open={open}>
          <Link href="/">Home</Link>
          <Link href="/design-development">Web Design</Link>
          <a href="#templates" aria-current={pathname.startsWith('/real-estate-templates') ? 'page' : undefined}>Templates</a>
          <a href="#contact">Contact</a>
        </nav>
        <button className="sv-theme" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={toggleTheme}>{dark ? <Sun size={22}/> : <Moon size={21}/>}</button>
        <ContactButton onOpen={() => setOpen(false)} />
        <button ref={menu} className="sv-menu" aria-label={open ? 'Close menu' : 'Open menu'}
          aria-controls="svnav" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X/> : <svg width="32" height="24" aria-hidden="true" viewBox="0 0 32 24"><path d="M1 7h30M9 16h22" stroke="currentColor" strokeWidth="2"/></svg>}
        </button>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer id="contact" className="sv-footer">
      <div className="sv-width">
        <div className="sv-footer-main">
          <h2>What are you working on?</h2>
          <div className="sv-address">
            <a href={'mailto:'+studio.email}><Mail size={17}/>{studio.email}</a>
            <a href={'tel:+'+studio.whatsapp}><Phone size={17}/>{studio.phone}</a>
          </div>
          <ContactButton/>
        </div>
        <div className="sv-footer-base">
          <p>© {new Date().getFullYear()} Stackverse Studio. All rights reserved.</p>
          <Brand white/>
          <a href="#home">Back to top <ArrowUp size={18} /></a>
        </div>
      </div>
    </footer>
  );
}
