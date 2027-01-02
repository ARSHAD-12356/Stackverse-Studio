'use client';

import { useState, useEffect, useId, useRef } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  Phone,
  Send,
  X,
} from 'lucide-react';
import {
  company,
  mapLocations,
  phoneUrl,
  projects,
  whatsappUrl,
  type Project,
} from '@/config/client';
import { Logo } from '@/components/demo/Tools';

const navLinks = [
  ['about', 'About'],
  ['projects', 'Projects'],
  ['highlights', 'Highlights'],
  ['amenities', 'Amenities'],
  ['gallery', 'Gallery'],
  ['location', 'Location'],
  ['contact', 'Contact'],
] as const;

export function ClassicHeader() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const btnRef = useRef<HTMLButtonElement>(null);

  return (
    <header className="cl-header">
      <div className="cl-topbar">
        <div className="wrap cl-topbar-inner">
          <span className="cl-topbar-addr">
            <MapPin size={13} aria-hidden="true" />
            <span>Bailey Road, Rukanpura, Patna 800014</span>
          </span>
          <div className="cl-topbar-links">
            <a href={`mailto:${company.email}`}>
              <Mail size={13} aria-hidden="true" />
              <span>{company.email}</span>
            </a>
            <a href={phoneUrl()}>
              <Phone size={13} aria-hidden="true" />
              <span>{company.phone}</span>
            </a>
            <a
              href={whatsappUrl('Hello DNS Homes, I would like information about your projects in Bihar.')}
              target="_blank"
              rel="noopener noreferrer"
              className="cl-topbar-wa"
            >
              <MessageCircle size={13} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      <div
        className="cl-navbar"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setOpen(false);
            btnRef.current?.focus();
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <div className="wrap cl-navbar-inner">
          <Logo />

          <nav className="cl-nav-desktop" aria-label="Primary navigation">
            {navLinks.map(([href, label]) => (
              <a key={href} href={`#${href}`}>
                {label}
              </a>
            ))}
          </nav>

          <div className="cl-nav-actions">
            <a href={phoneUrl()} className="cl-call-chip" aria-label={`Call ${company.short} at ${company.phone}`}>
              <Phone size={15} aria-hidden="true" />
              <span>Call Us</span>
            </a>
            <a href="#visit" className="action cl-nav-cta">
              Book Site Visit <ArrowRight size={15} aria-hidden="true" />
            </a>
            <button
              ref={btnRef}
              type="button"
              className="cl-menu-btn"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-controls={id}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        <nav id={id} className="cl-nav-mobile" data-open={open} aria-label="Mobile navigation">
          {navLinks.map(([href, label]) => (
            <a key={href} href={`#${href}`} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          <div className="cl-mobile-actions">
            <a href={phoneUrl()} className="cl-btn-outline">
              <Phone size={16} aria-hidden="true" /> Call Now
            </a>
            <a
              href={whatsappUrl('Hello DNS Homes, I would like information about your projects.')}
              target="_blank"
              rel="noopener noreferrer"
              className="cl-btn-wa"
            >
              <MessageCircle size={16} aria-hidden="true" /> WhatsApp
            </a>
            <a href="#visit" className="action cl-full-btn" onClick={() => setOpen(false)}>
              Book a Site Visit <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}

export function ClassicMapSection() {
  const [selectedId, setSelectedId] = useState(mapLocations[0].id);
  const active = mapLocations.find((loc) => loc.id === selectedId) ?? mapLocations[0];
  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(active.mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(active.mapQuery)}`;

  return (
    <div className="cl-map-layout">
      <div className="cl-map-column">
        <div className="cl-map-tabs" role="tablist" aria-label="Select project location">
          {mapLocations.map((loc) => (
            <button
              key={loc.id}
              type="button"
              role="tab"
              aria-selected={loc.id === active.id}
              onClick={() => setSelectedId(loc.id)}
            >
              {loc.label}
            </button>
          ))}
        </div>

        <div className="cl-map-frame">
          <iframe
            key={active.id}
            title={`Google Map showing ${active.label}`}
            src={embedSrc}
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="cl-map-footer">
          <div>
            <strong>{active.label}</strong>
            <p>{active.address}</p>
            {active.coordinates && <span className="cl-coords">GPS: {active.coordinates}</span>}
          </div>
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="cl-btn-outline cl-map-link">
            <Navigation size={15} aria-hidden="true" /> Open in Google Maps <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="cl-connectivity">
        <span className="cl-eyebrow-small">{active.subtitle}</span>
        <h3>Nearby Landmarks &amp; Connectivity</h3>
        <p className="cl-conn-intro">
          Key road, rail, airport, education, and healthcare connections around {active.label}.
        </p>

        <dl className="cl-conn-list">
          {active.nearby.map(([place, distance]) => (
            <div key={place}>
              <dt>
                <MapPin size={15} aria-hidden="true" />
                <span>{place}</span>
              </dt>
              <dd>{distance}</dd>
            </div>
          ))}
        </dl>

        <p className="cl-fine-note">Indicative travel times and distances based on project brochures.</p>

        <div className="cl-conn-cta">
          <a
            href={whatsappUrl(`Hello DNS Homes, please share the Google Maps location pin and directions for ${active.label}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="cl-btn-wa"
          >
            <MessageCircle size={16} aria-hidden="true" /> Get Pin on WhatsApp
          </a>
          <a href={phoneUrl()} className="cl-btn-outline">
            <Phone size={15} aria-hidden="true" /> Call Office
          </a>
        </div>
      </div>
    </div>
  );
}

export function ClassicEnquiryForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [project, setProject] = useState(projects[0].name);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const builtMessage = `Hello DNS Homes, my name is ${name || 'a prospective buyer'}. I am interested in ${project}.${message ? ' Message: ' + message : ''}${phone ? ' Phone: ' + phone : ''}`;

  return (
    <div className="cl-form-card" id="contact">
      <div className="cl-form-head">
        <span className="cl-eyebrow-small">Customer Enquiry</span>
        <h3>Send Us a Message</h3>
        <p>Ask about available apartments, plot sizes, floor plans, or pricing details.</p>
      </div>

      {!submitted ? (
        <form
          className="cl-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!e.currentTarget.reportValidity()) return;
            setSubmitted(true);
          }}
        >
          <div className="cl-form-grid">
            <label>
              Full name
              <input
                required
                type="text"
                minLength={2}
                maxLength={70}
                pattern=".*\S.*"
                autoComplete="name"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Phone number
              <input
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                pattern="[+]?(?:[0-9] *){7,15}"
                maxLength={20}
                title="Enter 7 to 15 digits"
                placeholder="+91 00000 00000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <label>
              Email (optional)
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Interested project
              <select value={project} onChange={(e) => setProject(e.target.value)}>
                {projects.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name} ({p.kind})
                  </option>
                ))}
                <option value="General Enquiry">General Enquiry</option>
              </select>
            </label>
            <label className="cl-span-full">
              Message
              <textarea
                rows={3}
                maxLength={500}
                placeholder="Tell us the unit type, plot size, or details you need..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
          </div>

          <div className="cl-form-actions">
            <button type="submit" className="action cl-full-btn">
              Submit Enquiry <Send size={15} aria-hidden="true" />
            </button>
            <a
              href={whatsappUrl(builtMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="cl-btn-wa cl-full-btn"
            >
              <MessageCircle size={16} aria-hidden="true" /> Send via WhatsApp
            </a>
          </div>
          <p className="cl-fine-note">Demo only. No personal data is stored or transmitted.</p>
        </form>
      ) : (
        <div role="status" className="cl-form-success">
          <div className="cl-success-icon">
            <Check size={24} aria-hidden="true" />
          </div>
          <h4>Enquiry Preview Ready</h4>
          <p>
            Thank you, <strong>{name}</strong>. Your enquiry for <strong>{project}</strong> has been prepared.
          </p>
          <p className="cl-fine-note">Demo mode — nothing has been sent or saved.</p>
          <div className="cl-success-btns">
            <a
              href={whatsappUrl(builtMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="cl-btn-wa"
            >
              <MessageCircle size={15} aria-hidden="true" /> Send on WhatsApp
            </a>
            <button type="button" className="cl-text-action" onClick={() => setSubmitted(false)}>
              Edit enquiry
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function localDate() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function ClassicVisitForm({ initial = projects[0] }: { initial?: Project }) {
  const [project, setProject] = useState(initial.name);
  const [slot, setSlot] = useState('Morning (10:00 AM – 12:30 PM)');
  const [preview, setPreview] = useState('');
  const [min, setMin] = useState('');

  useEffect(() => {
    setMin(localDate());
    function onSelect(e: Event) {
      setProject((e as CustomEvent<string>).detail);
      setPreview('');
    }
    window.addEventListener('visit-project', onSelect);
    return () => window.removeEventListener('visit-project', onSelect);
  }, []);

  return (
    <div className="cl-form-card cl-form-card-visit" id="visit">
      <div className="cl-form-head">
        <span className="cl-eyebrow-small">Site Visit Request</span>
        <h3>Book a Site Visit</h3>
        <p>Pick a project and convenient date. Our team will walk you through the site and layouts.</p>
      </div>

      <form
        className="cl-form visit"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const dateEl = form.elements.namedItem('visit-date') as HTMLInputElement;
          dateEl.min = localDate();
          if (!form.reportValidity()) return;
          const formatted = new Date(dateEl.value + 'T12:00').toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
          setPreview(`${project} · ${formatted} · ${slot}`);
        }}
      >
        <fieldset hidden={!!preview} className="cl-form-grid">
          <label>
            Full name
            <input
              required
              type="text"
              minLength={2}
              maxLength={70}
              pattern=".*\S.*"
              autoComplete="name"
              placeholder="Your name"
            />
          </label>
          <label>
            Phone number
            <input
              required
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              pattern="[+]?(?:[0-9] *){7,15}"
              maxLength={20}
              title="Enter 7 to 15 digits"
              placeholder="+91 00000 00000"
            />
          </label>
          <label>
            Project
            <select value={project} onChange={(e) => setProject(e.target.value)}>
              {projects.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Preferred date
            <input type="date" id="visit-date" name="visit-date" min={min} required />
          </label>
          <label className="cl-span-full">
            Preferred time slot
            <select value={slot} onChange={(e) => setSlot(e.target.value)}>
              <option>Morning (10:00 AM – 12:30 PM)</option>
              <option>Afternoon (12:30 PM – 3:30 PM)</option>
              <option>Evening (3:30 PM – 6:30 PM)</option>
            </select>
          </label>
          <div className="cl-span-full cl-form-actions">
            <button type="submit" className="visit-link cl-full-btn">
              Request Site Visit <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </fieldset>

        {preview && (
          <div role="status" className="cl-form-success">
            <div className="cl-success-icon">
              <Check size={24} aria-hidden="true" />
            </div>
            <h4>Visit Request Preview</h4>
            <p>{preview}</p>
            <p className="cl-fine-note">Nothing has been sent or booked.</p>
            <div className="cl-success-btns">
              <a
                href={whatsappUrl(`Hello DNS Homes, I would like to book a site visit: ${preview}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="cl-btn-wa"
              >
                <MessageCircle size={15} aria-hidden="true" /> Confirm via WhatsApp
              </a>
              <button type="button" className="cl-text-action" onClick={() => setPreview('')}>
                Edit details
              </button>
            </div>
          </div>
        )}

        <div className="cl-visit-note">
          <Clock size={14} aria-hidden="true" />
          <span>Office hours: {company.hours}. Demo form — details stay on this page.</span>
        </div>
      </form>
    </div>
  );
}
