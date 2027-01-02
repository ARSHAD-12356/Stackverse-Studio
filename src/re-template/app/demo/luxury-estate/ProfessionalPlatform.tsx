'use client';

import { useState, useMemo, useId, useRef } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  GitCompareArrows,
  Globe,
  Leaf,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  RotateCcw,
  Ruler,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { company, heights, heightsSpecs, heightsTowers, lifestyle, phoneUrl, projects, whatsappUrl } from '@/config/client';
import {
  brochures,
  formatINR,
  formatLakhs,
  initialLeads,
  initialListings,
  type LeadRecord,
  type LeadStatus,
  type Listing,
  type PropertyStatus,
} from '@/config/clients/dns-inventory';
import { Logo, Picture } from '@/components/demo/Tools';
import { LuxuryCover } from './LuxuryCover';
import { AreaConverter, CategorizedGallery, PriceCalculator, VideoShowcase } from './ProfessionalTools';
import {
  AdminDashboardPreview,
  AdvancedBookingSection,
  CompareModal,
  ListingDetailModal,
  ProfessionalMap,
} from './ProfessionalBooking';

const navLinks = [
  ['estates', 'Listings'],
  ['tools', 'Calculators'],
  ['brochures', 'Brochures'],
  ['videos', 'Videos'],
  ['gallery', 'Gallery'],
  ['location', 'Map'],
  ['dashboard', 'Admin Demo'],
] as const;

const locations = ['All Locations', 'Neora, Patna', 'Telmar Rd, Karauta', 'Ekma, Saran', 'Rajgir'] as const;
const budgets = [
  { key: 'all', label: 'Any Budget' },
  { key: 'under15', label: 'Under ₹15 L' },
  { key: '15to30', label: '₹15 L – ₹30 L' },
  { key: '30to50', label: '₹30 L – ₹50 L' },
  { key: '50plus', label: '₹50 L+' },
] as const;
const sizeRanges = [
  { key: 'all', label: 'Any Size' },
  { key: 'small', label: 'Up to 1,000 sq ft' },
  { key: 'mid', label: '1,001 – 1,800 sq ft' },
  { key: 'large', label: '1,800+ sq ft' },
] as const;

export function ProfessionalPlatform() {
  const [listings, setListings] = useState<Listing[]>(initialListings);
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // Discovery filter states
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'All' | 'Apartments' | 'Plots'>('All');
  const [locFilter, setLocFilter] = useState<string>('All Locations');
  const [budgetFilter, setBudgetFilter] = useState<string>('all');
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | PropertyStatus>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'size-asc' | 'size-desc'>('featured');

  // Interactive modals & booking sync
  const [activeListing, setActiveListing] = useState<Listing | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [bookingListingTitle, setBookingListingTitle] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = listings.filter((l) => {
      if (kindFilter !== 'All' && l.kind !== kindFilter) return false;
      if (locFilter !== 'All Locations' && l.locationGroup !== locFilter) return false;
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (budgetFilter === 'under15' && l.priceINR >= 1500000) return false;
      if (budgetFilter === '15to30' && (l.priceINR < 1500000 || l.priceINR > 3000000)) return false;
      if (budgetFilter === '30to50' && (l.priceINR < 3000000 || l.priceINR > 5000000)) return false;
      if (budgetFilter === '50plus' && l.priceINR <= 5000000) return false;
      if (sizeFilter === 'small' && l.areaSqFt > 1000) return false;
      if (sizeFilter === 'mid' && (l.areaSqFt <= 1000 || l.areaSqFt > 1800)) return false;
      if (sizeFilter === 'large' && l.areaSqFt <= 1800) return false;
      if (q) {
        const hay = `${l.id} ${l.title} ${l.project} ${l.location} ${l.kind} ${l.dimensions} ${l.highlights.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceINR - b.priceINR;
      if (sortBy === 'price-desc') return b.priceINR - a.priceINR;
      if (sortBy === 'size-asc') return a.areaSqFt - b.areaSqFt;
      if (sortBy === 'size-desc') return b.areaSqFt - a.areaSqFt;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [listings, query, kindFilter, locFilter, budgetFilter, sizeFilter, statusFilter, sortBy]);

  const compareItems = useMemo(
    () => compareIds.map((id) => listings.find((l) => l.id === id)).filter(Boolean) as Listing[],
    [compareIds, listings]
  );

  const hasFilters =
    !!query ||
    kindFilter !== 'All' ||
    locFilter !== 'All Locations' ||
    budgetFilter !== 'all' ||
    sizeFilter !== 'all' ||
    statusFilter !== 'All' ||
    sortBy !== 'featured';

  function resetFilters() {
    setQuery('');
    setKindFilter('All');
    setLocFilter('All Locations');
    setBudgetFilter('all');
    setSizeFilter('all');
    setStatusFilter('All');
    setSortBy('featured');
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function updateListingStatus(id: string, status: PropertyStatus) {
    setListings((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    setActiveListing((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
  }

  function addLead(data: Omit<LeadRecord, 'id' | 'date'>) {
    const todayLabel = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    setLeads((prev) => [
      {
        ...data,
        id: `LD-${1043 + prev.length}`,
        date: todayLabel,
      },
      ...prev,
    ]);
  }

  function updateLeadStatus(id: string, status: LeadStatus) {
    setLeads((prev) => prev.map((lead) => (lead.id === id ? { ...lead, status } : lead)));
  }

  function bookVisitFor(listing: Listing) {
    setBookingListingTitle(listing.title);
    requestAnimationFrame(() => document.getElementById('visit')?.scrollIntoView({ behavior: 'smooth' }));
  }

  const availCount = listings.filter((l) => l.status === 'Available').length;
  const bookedCount = listings.filter((l) => l.status === 'Booked').length;
  const soldCount = listings.filter((l) => l.status === 'Sold').length;

  return (
    <div className="luxury pro-platform">
      {/* STICKY EDITORIAL NAVBAR */}
      <header className="pr-header">
        <div
          className="pr-header-inner wrap"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setMenuOpen(false);
              menuBtnRef.current?.focus();
            }
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setMenuOpen(false);
          }}
        >
          <Logo />

          <nav className="pr-nav-desktop" aria-label="Primary navigation">
            {navLinks.map(([id, label]) => (
              <a key={id} href={`#${id}`}>{label}</a>
            ))}
          </nav>

          <div className="pr-nav-right">
            <a href={phoneUrl()} className="pr-nav-tel" aria-label={`Call ${company.short}`}>
              <Phone size={14} aria-hidden="true" />
              <span>{company.phone}</span>
            </a>
            <a href="#visit" className="pr-nav-cta">
              Book Visit <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <button
              ref={menuBtnRef}
              type="button"
              className="pr-menu-btn"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-controls={menuId}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <nav id={menuId} className="pr-nav-mobile" data-open={menuOpen} aria-label="Mobile navigation">
            {navLinks.map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
            <div className="pr-mobile-ctas">
              <a href={phoneUrl()} className="pr-btn-outline"><Phone size={15} /> Call Now</a>
              <a
                href={whatsappUrl('Hello DNS Homes, I would like information about your available properties.')}
                target="_blank"
                rel="noopener noreferrer"
                className="pr-btn-wa"
              >
                <MessageCircle size={15} /> WhatsApp
              </a>
              <a href="#visit" className="pr-btn-primary pr-full" onClick={() => setMenuOpen(false)}>
                Book a Site Visit
              </a>
            </div>
          </nav>
        </div>
      </header>

      <main>
        {/* EDITORIAL HERO */}
        <LuxuryCover />

        {/* COMPANY INTRO & LIVE PORTFOLIO OVERVIEW */}
        <section className="pr-section wrap" id="about">
          <div className="pr-intro-grid">
            <div>
              <span className="lux-label">{company.name} · {company.tagline}</span>
              <h2>Curated residences &amp; plots, built for <em>informed decisions.</em></h2>
              <p>{company.about}</p>
              <div className="pr-inline-ctas">
                <a href="#estates" className="pr-btn-primary">
                  Search Properties <ArrowRight size={15} aria-hidden="true" />
                </a>
                <a href="#tools" className="pr-btn-outline">
                  Price Calculator &amp; Converter
                </a>
              </div>
            </div>
            <div className="pr-intro-stats">
              <div>
                <strong>{listings.length}</strong>
                <span>Listed Units &amp; Plots</span>
              </div>
              <div>
                <strong className="pr-stat-avail">{availCount}</strong>
                <span>Available Now</span>
              </div>
              <div>
                <strong>{bookedCount} / {soldCount}</strong>
                <span>Booked / Sold</span>
              </div>
              <div>
                <strong>4 PDFs</strong>
                <span>Approved Brochures</span>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE PROPERTY DISCOVERY */}
        <section className="pr-section pr-band-alt" id="estates">
          <div className="wrap">
            <div className="pr-sec-head">
              <div>
                <span className="lux-label">Interactive Property Discovery</span>
                <h2>Explore <em>Available Inventory</em></h2>
              </div>
              <p>
                Filter by budget, location, plot size, type, or live availability status. Select up to three properties to compare side by side.
              </p>
            </div>

            {/* SEARCH & FILTER BAR */}
            <div className="pr-filter-panel">
              <div className="pr-search-row">
                <label className="pr-search-box">
                  <Search size={17} aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Search project, unit, location, or keyword (e.g. Harmony, 3 BHK, Rajgir, 1200)..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search properties"
                  />
                  {query && (
                    <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                      <X size={15} />
                    </button>
                  )}
                </label>

                <div className="pr-type-tabs" role="group" aria-label="Property type">
                  {(['All', 'Apartments', 'Plots'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={kindFilter === type}
                      onClick={() => setKindFilter(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pr-filter-grid">
                <label className="pr-filter-field">
                  <span>Location</span>
                  <select value={locFilter} onChange={(e) => setLocFilter(e.target.value)} aria-label="Filter by location">
                    {locations.map((loc) => <option key={loc}>{loc}</option>)}
                  </select>
                </label>

                <label className="pr-filter-field">
                  <span>Budget Range</span>
                  <select value={budgetFilter} onChange={(e) => setBudgetFilter(e.target.value)} aria-label="Filter by budget">
                    {budgets.map((b) => <option key={b.key} value={b.key}>{b.label}</option>)}
                  </select>
                </label>

                <label className="pr-filter-field">
                  <span>Plot / Unit Size</span>
                  <select value={sizeFilter} onChange={(e) => setSizeFilter(e.target.value)} aria-label="Filter by size">
                    {sizeRanges.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </label>

                <label className="pr-filter-field">
                  <span>Status</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'All' | PropertyStatus)}
                    aria-label="Filter by status"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Available">Available</option>
                    <option value="Booked">Booked</option>
                    <option value="Sold">Sold</option>
                  </select>
                </label>

                <label className="pr-filter-field">
                  <span>Sort By</span>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} aria-label="Sort properties">
                    <option value="featured">Featured First</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="size-asc">Size: Small to Large</option>
                    <option value="size-desc">Size: Large to Small</option>
                  </select>
                </label>
              </div>

              <div className="pr-results-meta">
                <span>
                  <Filter size={14} aria-hidden="true" /> Showing <strong>{filtered.length}</strong> of {listings.length} properties
                </span>
                <div className="pr-meta-right">
                  {compareIds.length > 0 && (
                    <button type="button" className="pr-meta-cmp" onClick={() => setCompareOpen(true)}>
                      <GitCompareArrows size={14} aria-hidden="true" /> Compare ({compareIds.length}/3)
                    </button>
                  )}
                  {hasFilters && (
                    <button type="button" className="pr-reset-btn" onClick={resetFilters}>
                      <RotateCcw size={13} aria-hidden="true" /> Reset filters
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* DYNAMIC LISTINGS GRID */}
            {filtered.length === 0 ? (
              <div className="pr-empty-state">
                <h3>No matching properties found</h3>
                <p>Try widening your budget, location, or size filter to see all available DNS Homes units and plots.</p>
                <button type="button" className="pr-btn-primary" onClick={resetFilters}>
                  Show All Properties
                </button>
              </div>
            ) : (
              <div className="pr-listings-grid">
                {filtered.map((item) => {
                  const isCompared = compareIds.includes(item.id);
                  return (
                    <article key={item.id} className="pr-listing-card" data-status={item.status.toLowerCase()}>
                      <div className="pr-listing-media">
                        <Image
                          src={item.image.src}
                          alt={item.image.alt}
                          fill
                          sizes="(max-width: 760px) 100vw, 33vw"
                          className="object-cover"
                        />
                        <div className="pr-media-badges">
                          <span className="pr-status" data-status={item.status.toLowerCase()}>
                            {item.status}
                          </span>
                          <span className="pr-kind-badge">{item.kind}</span>
                        </div>
                        <button
                          type="button"
                          className="pr-cmp-toggle"
                          aria-pressed={isCompared}
                          aria-label={isCompared ? `Remove ${item.title} from comparison` : `Add ${item.title} to comparison`}
                          onClick={() => toggleCompare(item.id)}
                        >
                          <GitCompareArrows size={14} aria-hidden="true" />
                          <span>{isCompared ? 'Compared' : 'Compare'}</span>
                        </button>
                      </div>

                      <div className="pr-listing-body">
                        <div className="pr-listing-top">
                          <span className="pr-project-tag">{item.project} · {item.id}</span>
                          <h3>{item.title}</h3>
                          <p className="pr-loc-line">
                            <MapPin size={13} aria-hidden="true" /> {item.locationGroup}
                          </p>
                        </div>

                        <div className="pr-price-row">
                          <div>
                            <strong>{formatLakhs(item.priceINR)}</strong>
                            <small>{formatINR(item.ratePerSqFt)} / sq ft est.</small>
                          </div>
                          <span className="pr-size-pill">
                            <Ruler size={13} aria-hidden="true" /> {item.areaSqFt.toLocaleString('en-IN')} sq ft
                          </span>
                        </div>

                        <ul className="pr-card-tags">
                          {item.highlights.slice(0, 3).map((tag) => <li key={tag}>{tag}</li>)}
                        </ul>

                        <div className="pr-listing-actions">
                          <button
                            type="button"
                            className="pr-btn-primary pr-grow"
                            onClick={() => setActiveListing(item)}
                          >
                            View Details <ArrowRight size={14} aria-hidden="true" />
                          </button>
                          <a
                            href={item.brochureUrl}
                            download={item.brochureName}
                            className="pr-icon-btn"
                            aria-label={`Download brochure for ${item.project}`}
                            title={`Download ${item.project} brochure`}
                          >
                            <Download size={16} aria-hidden="true" />
                          </a>
                          <a
                            href={whatsappUrl(`Hello DNS Homes, I am interested in ${item.title} (${item.id}) priced around ${formatLakhs(item.priceINR)}.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pr-icon-btn pr-icon-wa"
                            aria-label={`Enquire about ${item.title} on WhatsApp`}
                            title="WhatsApp Enquiry"
                          >
                            <MessageCircle size={16} aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            <p className="pr-disclaimer-center">Sample indicative pricing &amp; availability statuses shown for demonstration. Toggle statuses live inside the Admin Dashboard Preview below.</p>
          </div>
        </section>

        {/* PRICE CALCULATOR & AREA CONVERTER */}
        <section className="pr-section wrap" id="tools">
          <div className="pr-sec-head">
            <div>
              <span className="lux-label">Buyer Planning Tools</span>
              <h2>Price Calculator &amp; <em>Area Converter</em></h2>
            </div>
            <p>
              Estimate total property costs with PLC, registration, and EMI, or convert Bihar land units like Katha, Dismil, and Gaj instantly.
            </p>
          </div>
          <div className="pr-tools-grid">
            <PriceCalculator listings={listings} />
            <AreaConverter />
          </div>
        </section>

        {/* APPROVED BROCHURE DOWNLOADS */}
        <section className="pr-section pr-band-alt" id="brochures">
          <div className="wrap">
            <div className="pr-sec-head">
              <div>
                <span className="lux-label">Official Project Documents</span>
                <h2>Download <em>Brochures</em></h2>
              </div>
              <p>Access web-optimized PDF brochures prepared directly from DNS Homes’ approved project documents.</p>
            </div>
            <div className="pr-brochure-grid">
              {brochures.map((b) => (
                <article key={b.id} className="pr-brochure-card">
                  <div className="pr-brochure-thumb">
                    <Image src={b.cover.src} alt={`${b.project} brochure preview`} fill sizes="(max-width: 760px) 100vw, 25vw" className="object-cover" />
                    <span className="pr-pdf-badge"><FileText size={13} aria-hidden="true" /> PDF</span>
                  </div>
                  <div className="pr-brochure-body">
                    <h3>{b.project}</h3>
                    <p>{b.subtitle}</p>
                    <a
                      href={b.url}
                      download={b.fileName}
                      className="pr-btn-outline pr-full"
                      onClick={() =>
                        addLead({
                          name: 'Brochure Download',
                          phone: 'Web Visitor',
                          project: b.project,
                          source: 'Brochure',
                          status: 'New',
                          note: `Downloaded ${b.fileName}`,
                        })
                      }
                    >
                      <Download size={15} aria-hidden="true" /> Download PDF
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* VIDEO SHOWCASE */}
        <section className="pr-section wrap" id="videos">
          <div className="pr-sec-head">
            <div>
              <span className="lux-label">Project Walkthroughs</span>
              <h2>Property <em>Video Showcase</em></h2>
            </div>
            <p>Watch real project walkthrough films and highway corridor overviews before scheduling your on-site visit.</p>
          </div>
          <VideoShowcase />
        </section>

        {/* LIFESTYLE, AMENITIES & TOWER SPECIFICATIONS */}
        <section className="lux-leisure pr-section" id="leisure">
          <div className="wrap">
            <span className="lux-label">{heights.name} · Amenities</span>
            <h2>From dawn <em>to dusk</em></h2>
            <div className="lux-trio">
              {lifestyle.map((item) => (
                <article key={item.title}>
                  <div className="lux-image"><Picture photo={item.image} /></div>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CLASSIC PARITY: PROJECT HIGHLIGHTS & SPECIFICATIONS */}
        <section className="pr-section wrap" id="highlights">
          <div className="pr-sec-head">
            <div>
              <span className="lux-label">Project Highlights · {heights.name}</span>
              <h2>Towers &amp; <em>Specifications</em></h2>
            </div>
            <p>Verified floor configurations and standard building specifications from the Harmony Heights project brochure.</p>
          </div>
          <div className="pr-specs-layout">
            <div className="pr-table-card">
              <h3>Tower &amp; Unit Breakdown</h3>
              <div className="pr-table-scroll">
                <table className="pr-spec-table">
                  <thead>
                    <tr><th>Tower</th><th>Structure</th><th>Unit</th><th>SBUA</th><th>Carpet</th></tr>
                  </thead>
                  <tbody>
                    {heightsTowers.map((row) => (
                      <tr key={row.tower}>
                        <td><strong>{row.tower}</strong></td>
                        <td>{row.floors}</td>
                        <td>{row.unit}</td>
                        <td className="pr-mono">{row.sbua}</td>
                        <td className="pr-mono">{row.carpet}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="pr-table-card">
              <h3>Standard Specifications</h3>
              <ul className="pr-spec-list">
                {heightsSpecs.map((spec) => (
                  <li key={spec.label}>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <div><strong>{spec.label}</strong><span>{spec.detail}</span></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CATEGORIZED GALLERY + LIGHTBOX */}
        <section className="pr-section wrap" id="gallery">
          <div className="pr-sec-head">
            <div>
              <span className="lux-label">Architecture &amp; Interiors</span>
              <h2>Property <em>Gallery</em></h2>
            </div>
            <p>Filter by exteriors, interiors, amenities, or floor plans. Click any image to open the full-screen lightbox.</p>
          </div>
          <CategorizedGallery />
        </section>

        {/* GOOGLE MAPS & CONNECTIVITY */}
        <section className="pr-section pr-band-alt" id="location">
          <div className="wrap">
            <div className="pr-sec-head">
              <div>
                <span className="lux-label">Location &amp; Connectivity</span>
                <h2>Explore Sites on <em>Google Maps</em></h2>
              </div>
              <p>Switch between our Patna office and each project site to check GPS coordinates and brochure-verified travel times.</p>
            </div>
            <ProfessionalMap />
          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="pr-why pr-section">
          <div className="wrap">
            <div className="pr-sec-head pr-sec-head-light">
              <div>
                <span className="lux-label">Why DNS Homes</span>
                <h2>Built on clarity, <em>backed by access.</em></h2>
              </div>
              <p>Designed to give buyers complete transparency before stepping onto the site.</p>
            </div>
            <div className="pr-why-grid">
              <article><Building2 size={22} /><h3>Verified Brochures</h3><p>Authentic floor plans, dimensions, tower layouts, and connectivity notes directly from project documents.</p></article>
              <article><ShieldCheck size={22} /><h3>Clear Status Tracking</h3><p>Real-time demo visibility across Available, Booked, and Sold units so buyers focus on open options.</p></article>
              <article><Leaf size={22} /><h3>Planned Communities</h3><p>Landscaped courtyards, wide internal roads, green parks, CCTV security, and EV charging provisions.</p></article>
              <article><CalendarCheck size={22} /><h3>Guided Site &amp; Video Tours</h3><p>Book exact date &amp; time slots for in-person walkthroughs or live video previews from Patna.</p></article>
            </div>
          </div>
        </section>

        {/* ADVANCED SITE VISIT BOOKING & PROJECT ENQUIRY */}
        <section className="pr-section wrap">
          <div className="pr-sec-head">
            <div>
              <span className="lux-label">Schedule &amp; Enquire</span>
              <h2>Plan Your <em>Private Visit</em></h2>
            </div>
            <p>Choose an exact date and time slot for an in-person or video tour, or send a direct sales enquiry below.</p>
          </div>
          <AdvancedBookingSection
            listings={listings}
            preselectedTitle={bookingListingTitle}
            onAddLead={addLead}
          />
        </section>

        {/* ADMIN & ENQUIRY MANAGEMENT DASHBOARD PREVIEW */}
        <section className="pr-section pr-band-alt" id="dashboard">
          <div className="wrap">
            <div className="pr-sec-head">
              <div>
                <span className="lux-label">Included in Professional Package · ₹40,000</span>
                <h2>Admin &amp; Enquiry <em>Dashboard Preview</em></h2>
              </div>
              <p>
                Preview how the DNS Homes team manages property statuses and customer leads. Try changing a unit’s status or submitting a booking form above to see live updates here.
              </p>
            </div>
            <AdminDashboardPreview
              listings={listings}
              leads={leads}
              onUpdateStatus={updateListingStatus}
              onUpdateLeadStatus={updateLeadStatus}
            />
          </div>
        </section>
      </main>

      {/* PROFESSIONAL FOOTER */}
      <footer className="pr-footer">
        <div className="wrap">
          <div className="pr-footer-grid">
            <div>
              <Logo />
              <h3>{company.name}</h3>
              <p className="pr-footer-tag">“{company.tagline}”</p>
              <p className="pr-footer-addr">{company.office}</p>
            </div>
            <div>
              <h4>Explore</h4>
              <nav aria-label="Footer navigation">
                {navLinks.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
                <a href="#visit">Book Site Visit</a>
              </nav>
            </div>
            <div>
              <h4>Projects</h4>
              <ul>
                {projects.map((p) => (
                  <li key={p.name}>
                    <a href="#estates">{p.name} <span>· {p.kind}</span></a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Sales Desk</h4>
              <ul className="pr-footer-contact">
                <li><Phone size={14} /><a href={phoneUrl()}>{company.phone}</a></li>
                <li>
                  <MessageCircle size={14} />
                  <a href={whatsappUrl('Hello DNS Homes, I would like to speak with your sales team.')} target="_blank" rel="noopener noreferrer">
                    WhatsApp Enquiry
                  </a>
                </li>
                <li><Mail size={14} /><a href={`mailto:${company.email}`}>{company.email}</a></li>
                <li><Globe size={14} /><span>{company.website}</span></li>
              </ul>
            </div>
          </div>

          <div className="pr-footer-base">
            <p>© {new Date().getFullYear()} {company.name}. {company.note}</p>
            <a className="round" href="#top" aria-label="Back to top"><ArrowUp size={18} /></a>
          </div>
        </div>
      </footer>

      {/* STICKY COMPARE TRAY */}
      {compareIds.length > 0 && (
        <div className="pr-compare-tray" role="region" aria-label="Property comparison bar">
          <span>
            <GitCompareArrows size={16} aria-hidden="true" />
            <strong>{compareIds.length}/3</strong> selected for comparison
          </span>
          <div className="pr-tray-btns">
            <button type="button" className="pr-btn-primary" onClick={() => setCompareOpen(true)}>
              Compare Now
            </button>
            <button type="button" className="pr-tray-clear" onClick={() => setCompareIds([])} aria-label="Clear comparison">
              Clear
            </button>
          </div>
        </div>
      )}

      {/* FLOATING WHATSAPP */}
      <a
        href={whatsappUrl('Hello DNS Homes, I would like help finding an apartment or residential plot.')}
        target="_blank"
        rel="noopener noreferrer"
        className="pr-wa-float"
        data-lifted={compareIds.length > 0}
        aria-label="Chat with DNS Homes on WhatsApp"
      >
        <MessageCircle size={20} aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      {/* MODALS */}
      {activeListing && (
        <ListingDetailModal
          listing={activeListing}
          compared={compareIds.includes(activeListing.id)}
          onToggleCompare={toggleCompare}
          onClose={() => setActiveListing(null)}
          onBookVisit={bookVisitFor}
          onAddLead={addLead}
        />
      )}

      {compareOpen && compareItems.length > 0 && (
        <CompareModal
          items={compareItems}
          onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
          onClose={() => setCompareOpen(false)}
        />
      )}
    </div>
  );
}
