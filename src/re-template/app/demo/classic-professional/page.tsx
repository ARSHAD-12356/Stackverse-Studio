import '@fontsource-variable/manrope';
import './classic.css';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clapperboard,
  Compass,
  Dumbbell,
  Globe,
  Landmark,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  PersonStanding,
  Phone,
  ShieldCheck,
  Trees,
  Trophy,
  Waves,
  Zap,
} from 'lucide-react';
import {
  company,
  heights,
  heightsSpecs,
  heightsTowers,
  headlines,
  phoneUrl,
  photos,
  projects,
  whatsappUrl,
} from '@/config/client';
import { Gallery, Logo, Picture } from '@/components/demo/Tools';
import { Directory } from './Directory';
import {
  ClassicEnquiryForm,
  ClassicHeader,
  ClassicMapSection,
  ClassicVisitForm,
} from './ClassicWidgets';
import { ClassicHeroCarousel } from './ClassicHeroCarousel';

export const metadata = {
  title: `${company.short} | Apartments & Residential Plots in Bihar`,
};

const amenities = [
  { icon: Waves, name: 'Swimming Pool', desc: 'Landscaped pool with sun loungers and deck space.' },
  { icon: Building2, name: 'Clubhouse', desc: 'Community hall & indoor lounge for family gatherings.' },
  { icon: Trees, name: 'Central Courtyard', desc: 'Floral pathways and green open spaces between towers.' },
  { icon: Trophy, name: 'Play & Sports Area', desc: 'Kids’ play zone, cricket pitch & badminton court.' },
  { icon: Dumbbell, name: 'Gym & Fitness', desc: 'Everyday fitness space right inside the community.' },
  { icon: PersonStanding, name: 'Yoga Space', desc: 'Dedicated calm zone for morning yoga and wellness.' },
  { icon: Clapperboard, name: 'Open-Air Theatre', desc: 'Evening community screenings and outdoor events.' },
  { icon: Landmark, name: 'Temple & Fountain', desc: 'Serene spiritual corner with water feature.' },
  { icon: ShieldCheck, name: '24×7 Security & CCTV', desc: 'Gated access control, lift CCTV & intercom per flat.' },
  { icon: Zap, name: 'EV Charging & Power', desc: 'EV charging provision with DG backup up to 500W.' },
];

const trustPillars = [
  {
    icon: MapPin,
    title: 'Strategic Growth Locations',
    desc: 'Projects positioned near key transit routes — Neora Station, Bihta Airport, Rajgir Corridor, Ekma Station & Nalanda University.',
  },
  {
    icon: CheckCircle2,
    title: 'Clear Layouts & Specs',
    desc: 'Transparent tower breakdowns, SBUA/carpet dimensions, and plot measurement tables published directly from project brochures.',
  },
  {
    icon: Leaf,
    title: 'Family-First Communities',
    desc: 'Green parks, wide internal roads, courtyard play areas, clubhouse spaces, and gated entrances planned around everyday living.',
  },
  {
    icon: CalendarCheck,
    title: 'Personal Site Visit Support',
    desc: 'Direct phone and WhatsApp coordination with our Bailey Road, Patna team to schedule guided walkthroughs at your convenience.',
  },
];

const footerLinks = [
  ['about', 'About DNS Homes'],
  ['projects', 'Featured Projects'],
  ['highlights', 'Project Highlights'],
  ['amenities', 'Amenities'],
  ['gallery', 'Image Gallery'],
  ['location', 'Location & Map'],
  ['visit', 'Book Site Visit'],
];

export default function Classic() {
  return (
    <div className="classic">
      <ClassicHeader />

      <main>
        {/* HERO */}
        <section className="cl-hero">
          <ClassicHeroCarousel />
          <div className="wrap cl-hero-inner">
            <div className="cl-hero-copy">
              <div className="cl-hero-tag">
                <span>{company.name}</span>
                <span className="cl-tag-dot" aria-hidden="true">·</span>
                <span>{company.tagline}</span>
              </div>
              <h1>
                {headlines.classic[0]}
                <br />
                {headlines.classic[1]}
              </h1>
              <p>
                Thoughtfully planned 3 BHK apartments and gated residential plots across Patna, Saran, and Rajgir — built with honest specifications and strong everyday connectivity.
              </p>
              <div className="cl-hero-buttons">
                <a className="action" href="#projects">
                  Explore Projects <ArrowRight size={17} aria-hidden="true" />
                </a>
                <a className="cl-hero-outline" href="#visit">
                  Book a Site Visit
                </a>
              </div>
              <div className="cl-hero-direct">
                <a href={phoneUrl()}>
                  <Phone size={15} aria-hidden="true" />
                  <span>{company.phone}</span>
                </a>
                <a
                  href={whatsappUrl('Hello DNS Homes, I would like to enquire about your residential projects in Bihar.')}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>
          </div>

          <div className="cl-hero-strip">
            <div className="wrap cl-strip-grid">
              <div>
                <strong>04 Projects</strong>
                <span>Apartments &amp; Plotted Townships</span>
              </div>
              <div>
                <strong>Patna · Saran · Rajgir</strong>
                <span>Growing Residential Corridors</span>
              </div>
              <div>
                <strong>3 BHK &amp; Plots</strong>
                <span>431.6 sq ft EWS to 3,000 sq ft</span>
              </div>
              <div>
                <strong>Gated Living</strong>
                <span>CCTV, Parks &amp; Wide Internal Roads</span>
              </div>
            </div>
          </div>
        </section>

        {/* COMPANY INTRODUCTION */}
        <section className="wrap cl-section" id="about">
          <div className="cl-about-grid">
            <div className="cl-about-media">
              <div className="cl-about-img">
                <Picture photo={photos.living} sizes="(max-width: 820px) 100vw, 48vw" />
              </div>
              <div className="cl-about-caption">
                <Compass size={16} aria-hidden="true" />
                <div>
                  <strong>{heights.name}</strong>
                  <span>Architectural Consultant: {company.architect}</span>
                </div>
              </div>
            </div>

            <div className="cl-about-copy">
              <span className="cl-eyebrow">About {company.short}</span>
              <h2>{company.tagline}</h2>
              <p>{company.about}</p>
              <p>
                Whether your family is choosing a spacious 3 BHK apartment overlooking landscaped greens in Neora or investing in a residential plot with wide roads and boundary security, our team keeps every step straightforward and transparent.
              </p>

              <dl className="cl-stat-row">
                <div>
                  <dt>Featured Projects</dt>
                  <dd>04</dd>
                </div>
                <div>
                  <dt>Harmony Towers</dt>
                  <dd>04</dd>
                </div>
                <div>
                  <dt>Plot Sizes (sq ft)</dt>
                  <dd>600–3,000</dd>
                </div>
                <div>
                  <dt>Security</dt>
                  <dd>24×7</dd>
                </div>
              </dl>

              <div className="cl-inline-actions">
                <a className="cl-text-link" href="#location">
                  View Office &amp; Project Maps <ArrowRight size={16} aria-hidden="true" />
                </a>
                <a href={phoneUrl()} className="cl-btn-outline">
                  <Phone size={15} aria-hidden="true" /> Talk to Our Team
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED PROJECTS & BASIC PROPERTY CARDS (NO ADVANCED FILTERS) */}
        <section className="cl-tint cl-section" id="projects">
          <Directory />
        </section>

        {/* PROJECT HIGHLIGHTS (AUTHENTIC MAIN.PDF DATA) */}
        <section className="wrap cl-section" id="highlights">
          <div className="cl-section-head">
            <div>
              <span className="cl-eyebrow">Project Highlights · {heights.name}</span>
              <h2>Tower Breakdown &amp; Specifications</h2>
            </div>
            <p className="cl-section-desc">
              Verified floor configurations, areas, and standard building specifications from the Harmony Heights project brochure.
            </p>
          </div>

          <div className="cl-highlights-grid">
            <div className="cl-table-panel">
              <div className="cl-panel-title">
                <h3>Tower &amp; Unit Configuration</h3>
                <span>Neora, Patna · 4 Towers</span>
              </div>
              <div className="cl-table-wrap">
                <table className="cl-spec-table">
                  <thead>
                    <tr>
                      <th>Tower</th>
                      <th>Structure</th>
                      <th>Unit Type</th>
                      <th>SBUA</th>
                      <th>Carpet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {heightsTowers.map((row) => (
                      <tr key={row.tower}>
                        <td><strong>{row.tower}</strong></td>
                        <td>{row.floors}</td>
                        <td>{row.unit}</td>
                        <td className="cl-num">{row.sbua}</td>
                        <td className="cl-num">{row.carpet}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="cl-plan-preview">
                <div className="cl-plan-thumb">
                  <Picture photo={photos.floor} sizes="(max-width: 760px) 100vw, 220px" />
                </div>
                <div>
                  <strong>Typical 3 BHK Floor Layout (Tower C)</strong>
                  <p>
                    Open-concept living and dining area extending to a private balcony, parallel kitchen with utility space, and well-separated bedrooms.
                  </p>
                  <a
                    href={whatsappUrl('Hello DNS Homes, please share the complete Harmony Heights floor plan PDF.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cl-text-link"
                  >
                    Request Floor Plan on WhatsApp <ArrowRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <div className="cl-specs-panel">
              <div className="cl-panel-title">
                <h3>Standard Specifications</h3>
                <span>Towers A, B, C &amp; D</span>
              </div>
              <ul className="cl-specs-list">
                {heightsSpecs.map((spec) => (
                  <li key={spec.label}>
                    <CheckCircle2 size={17} aria-hidden="true" />
                    <div>
                      <strong>{spec.label}</strong>
                      <span>{spec.detail}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="cl-spec-note">
                DG backup limits: up to 400W per 2 BHK and 500W per 3 BHK apartment. All dimensions and finishes are subject to developer confirmation.
              </div>
            </div>
          </div>
        </section>

        {/* AMENITIES */}
        <section className="cl-tint cl-section" id="amenities">
          <div className="wrap">
            <div className="cl-section-head">
              <div>
                <span className="cl-eyebrow">{heights.name} · Lifestyle</span>
                <h2>Project Amenities</h2>
              </div>
              <p className="cl-section-desc">
                Practical everyday amenities planned for recreation, family gatherings, green walks, and peace of mind.
              </p>
            </div>

            <ul className="cl-amenities-grid">
              {amenities.map(({ icon: Icon, name, desc }) => (
                <li key={name}>
                  <span className="cl-amenity-icon">
                    <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{name}</h3>
                    <p>{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="cl-why cl-section" id="why">
          <div className="wrap">
            <div className="cl-section-head cl-section-head-dark">
              <div>
                <span className="cl-eyebrow cl-eyebrow-light">Why Choose DNS Homes</span>
                <h2>Built on Clarity, Location &amp; Trust</h2>
              </div>
              <p className="cl-section-desc">
                A straightforward buying journey backed by local Patna presence and clear project information.
              </p>
            </div>

            <div className="cl-why-grid">
              {trustPillars.map(({ icon: Icon, title, desc }) => (
                <article key={title}>
                  <span className="cl-why-icon">
                    <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>

            <div className="cl-cta-bar">
              <div>
                <h3>Ready to discuss apartments or plots?</h3>
                <p>Speak directly with our Patna sales desk or message us on WhatsApp for brochures and current availability.</p>
              </div>
              <div className="cl-cta-bar-btns">
                <a href={phoneUrl()} className="cl-btn-white">
                  <Phone size={16} aria-hidden="true" /> Call {company.phone}
                </a>
                <a
                  href={whatsappUrl('Hello DNS Homes, I would like to speak with your team about your projects.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cl-btn-wa"
                >
                  <MessageCircle size={16} aria-hidden="true" /> WhatsApp Now
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* GOOGLE MAPS & CONNECTIVITY */}
        <section className="wrap cl-section" id="location">
          <div className="cl-section-head">
            <div>
              <span className="cl-eyebrow">Location &amp; Connectivity</span>
              <h2>Find Us on Google Maps</h2>
            </div>
            <p className="cl-section-desc">
              Switch between our Patna head office and project sites to inspect the area, coordinates, and nearby landmarks.
            </p>
          </div>

          <ClassicMapSection />
        </section>

        {/* PROJECT IMAGE GALLERY */}
        <section className="cl-tint cl-section" id="gallery">
          <div className="wrap">
            <div className="cl-section-head">
              <div>
                <span className="cl-eyebrow">Visual Overview</span>
                <h2>Project Image Gallery</h2>
              </div>
              <p className="cl-section-desc">
                Click any photograph to view it full-screen. Browse residences, balconies, courtyard amenities, and evening views.
              </p>
            </div>

            <div className="cl-gallery">
              <Gallery
                items={[
                  photos.night,
                  photos.aerial,
                  photos.living,
                  photos.pool,
                  photos.clubhouse,
                  photos.balcony,
                  photos.garden,
                  photos.ahana,
                ]}
              />
            </div>
          </div>
        </section>

        {/* CUSTOMER ENQUIRY & SITE VISIT FORMS */}
        <section className="wrap cl-section cl-contact-section">
          <div className="cl-section-head">
            <div>
              <span className="cl-eyebrow">Enquire &amp; Visit</span>
              <h2>Get in Touch With Our Team</h2>
            </div>
            <p className="cl-section-desc">
              Send a quick enquiry for pricing and floor plans, or schedule a guided site visit at your preferred date.
            </p>
          </div>

          <div className="cl-forms-grid">
            <ClassicEnquiryForm />
            <ClassicVisitForm />
          </div>

          <div className="cl-contact-strip">
            <div>
              <MapPin size={18} aria-hidden="true" />
              <div>
                <strong>Registered Office</strong>
                <span>{company.office}</span>
              </div>
            </div>
            <div>
              <Phone size={18} aria-hidden="true" />
              <div>
                <strong>Direct Phone</strong>
                <a href={phoneUrl()}>{company.phone}</a>
              </div>
            </div>
            <div>
              <Mail size={18} aria-hidden="true" />
              <div>
                <strong>Email &amp; Web</strong>
                <a href={`mailto:${company.email}`}>{company.email}</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* PROFESSIONAL FOOTER */}
      <footer className="cl-footer">
        <div className="wrap">
          <div className="cl-footer-grid">
            <div className="cl-footer-brand">
              <Logo />
              <h3>{company.name}</h3>
              <p className="cl-footer-tagline">“{company.tagline}”</p>
              <p className="cl-footer-addr">{company.office}</p>
            </div>

            <div className="cl-footer-col">
              <h4>Quick Links</h4>
              <nav aria-label="Footer quick links">
                {footerLinks.map(([id, label]) => (
                  <a key={id} href={`#${id}`}>
                    {label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="cl-footer-col">
              <h4>Our Projects</h4>
              <ul>
                {projects.map((p) => (
                  <li key={p.name}>
                    <a href="#projects">
                      <strong>{p.name}</strong>
                      <span>{p.kind} · {p.sizes}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="cl-footer-col">
              <h4>Contact Us</h4>
              <ul className="cl-footer-contact">
                <li>
                  <Phone size={15} aria-hidden="true" />
                  <a href={phoneUrl()}>{company.phone}</a>
                </li>
                <li>
                  <MessageCircle size={15} aria-hidden="true" />
                  <a
                    href={whatsappUrl('Hello DNS Homes, I have an enquiry regarding your projects.')}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp Enquiry
                  </a>
                </li>
                <li>
                  <Mail size={15} aria-hidden="true" />
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </li>
                <li>
                  <Globe size={15} aria-hidden="true" />
                  <span>{company.website}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="cl-footer-bottom">
            <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
            <p className="cl-footer-disclaimer">{company.note}</p>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP ACTION */}
      <a
        href={whatsappUrl('Hello DNS Homes, I would like to enquire about your apartments and plots in Bihar.')}
        target="_blank"
        rel="noopener noreferrer"
        className="cl-wa-float"
        aria-label="Chat with DNS Homes on WhatsApp"
      >
        <MessageCircle size={22} aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
