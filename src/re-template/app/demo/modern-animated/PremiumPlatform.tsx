'use client';

import { useState, useEffect, useMemo, useId, useRef } from 'react';
import Image from 'next/image';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Download,
  GitCompareArrows,
  Globe,
  Heart,
  Leaf,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { company, headlines, heightsSpecs, heightsTowers, phoneUrl, photos, portfolio, projects, whatsappUrl } from '@/config/client';
import {
  brochures,
  formatINR,
  formatLakhs,
  initialListings,
  type Listing,
  type PropertyStatus,
} from '@/config/clients/dns-inventory';
import {
  initialFollowUps,
  initialTownships,
  type CrmFollowUp,
  type TownshipLayout,
} from '@/config/clients/dns-premium';
import { Logo, Picture } from '@/components/demo/Tools';
import { Explorer, Motion, Reel } from './Interactive';
import { InteractivePlotMap, LocationExplorer, MasterPlanViewer } from './PremiumMap';
import { CinematicGallery, FinancialSuite, SmartRecommendations, VirtualTourSection } from './PremiumSuite';
import { ExecutiveDashboards, PremiumBooking, WishlistDrawer } from './PremiumDashboards';

const navLinks = [
  ['plot-map', 'Plot Map'],
  ['master-plan', 'Master Plan'],
  ['tour', 'Virtual Tour'],
  ['plots', 'Listings'],
  ['calculators', 'Calculators'],
  ['dashboards', 'Dashboards'],
] as const;

const WISHLIST_KEY = 'dns_premium_wishlist_v1';

export function PremiumPlatform() {
  const [listings, setListings] = useState<Listing[]>(initialListings);
  const [townships, setTownships] = useState<TownshipLayout[]>(initialTownships);
  const [followUps, setFollowUps] = useState<CrmFollowUp[]>(initialFollowUps);
  const [customerBookings, setCustomerBookings] = useState<
    { ref: string; item: string; date: string; slot: string; mode: string }[]
  >([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [inspectListing, setInspectListing] = useState<Listing | null>(null);
  const [bookingTarget, setBookingTarget] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // Listing discovery filters (full Classic + Professional parity)
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'All' | 'Apartments' | 'Plots'>('All');
  const [locFilter, setLocFilter] = useState('All Locations');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'All' | PropertyStatus>('All');
  const [budgetFilter, setBudgetFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'size-asc' | 'size-desc'>('featured');

  // Project-specific modal enquiry state
  const [modalName, setModalName] = useState('');
  const [modalPhone, setModalPhone] = useState('');
  const [modalSent, setModalSent] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_KEY);
      if (saved) setWishlist(JSON.parse(saved));
    } catch {
      /* ignore storage errors */
    }
  }, []);

  function toggleWishlist(id: string) {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-2), id]));
  }

  function updateListingStatus(id: string, status: PropertyStatus) {
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  }

  function updatePlotStatus(townshipId: TownshipLayout['id'], plotId: string, status: PropertyStatus) {
    setTownships((prev) =>
      prev.map((t) =>
        t.id === townshipId ? { ...t, plots: t.plots.map((p) => (p.id === plotId ? { ...p, status } : p)) } : t
      )
    );
  }

  function addFollowUp(entry: Omit<CrmFollowUp, 'id'>) {
    setFollowUps((prev) => [{ ...entry, id: `CRM-${305 + prev.length}` }, ...prev]);
  }

  function jumpToBooking(label: string) {
    setBookingTarget(label);
    requestAnimationFrame(() => document.getElementById('visit')?.scrollIntoView({ behavior: 'smooth' }));
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = listings.filter((l) => {
      if (kindFilter !== 'All' && l.kind !== kindFilter) return false;
      if (locFilter !== 'All Locations' && l.locationGroup !== locFilter) return false;
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (sizeFilter === 'small' && l.areaSqFt > 1000) return false;
      if (sizeFilter === 'mid' && (l.areaSqFt <= 1000 || l.areaSqFt > 1800)) return false;
      if (sizeFilter === 'large' && l.areaSqFt <= 1800) return false;
      if (budgetFilter === 'under15' && l.priceINR >= 1500000) return false;
      if (budgetFilter === '15to30' && (l.priceINR < 1500000 || l.priceINR > 3000000)) return false;
      if (budgetFilter === '30plus' && l.priceINR < 3000000) return false;
      if (q && !`${l.title} ${l.project} ${l.location} ${l.kind}`.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceINR - b.priceINR;
      if (sortBy === 'price-desc') return b.priceINR - a.priceINR;
      if (sortBy === 'size-asc') return a.areaSqFt - b.areaSqFt;
      if (sortBy === 'size-desc') return b.areaSqFt - a.areaSqFt;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [listings, query, kindFilter, locFilter, statusFilter, sizeFilter, budgetFilter, sortBy]);

  const wishlistItems = useMemo(() => {
    const fromListings = listings
      .filter((l) => wishlist.includes(l.id))
      .map((l) => ({
        id: l.id,
        title: l.title,
        subtitle: `${l.project} · ${formatLakhs(l.priceINR)}`,
        status: l.status,
        image: l.image.src,
      }));
    const fromPlots = townships.flatMap((t) =>
      t.plots
        .filter((p) => wishlist.includes(p.id))
        .map((p) => ({
          id: p.id,
          title: `${t.name} · Plot ${p.code}`,
          subtitle: `${p.dimensions} · ${formatINR(p.areaSqFt * p.ratePerSqFt)}`,
          status: p.status,
          image: t.id === 'ahana' ? '/media/ahana.webp' : t.id === 'ekma' ? '/media/ekma.webp' : '/media/mountain.webp',
        }))
    );
    return [...fromListings, ...fromPlots];
  }, [listings, townships, wishlist]);

  const compareItems = useMemo(
    () => compareIds.map((id) => listings.find((l) => l.id === id)).filter(Boolean) as Listing[],
    [compareIds, listings]
  );

  return (
    <div className="modern">
      <Motion />

      {/* FLOATING CINEMATIC NAVBAR */}
      <header className="pm-header">
        <div
          className="pm-header-inner"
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

          <nav className="pm-nav-pill" aria-label="Primary navigation">
            {navLinks.map(([id, label]) => (
              <a key={id} href={`#${id}`}>{label}</a>
            ))}
          </nav>

          <div className="pm-nav-actions">
            <button
              type="button"
              className="pm-wish-btn"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Open wishlist (${wishlist.length} saved)`}
            >
              <Heart size={16} fill={wishlist.length > 0 ? 'currentColor' : 'none'} />
              <span>{wishlist.length}</span>
            </button>
            <a href="#visit" className="action pm-nav-cta">
              Book Visit <ArrowUpRight size={16} />
            </a>
            <button
              ref={menuBtnRef}
              type="button"
              className="pm-menu-btn"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-controls={menuId}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <nav id={menuId} className="pm-nav-mobile" data-open={menuOpen} aria-label="Mobile navigation">
            {navLinks.map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
            <div className="pm-mobile-btns">
              <a href={phoneUrl()} className="pm-btn-ghost"><Phone size={15} /> Call</a>
              <a href={whatsappUrl('Hello DNS Homes, I would like information about your smart property platform projects.')} target="_blank" rel="noopener noreferrer" className="pm-btn-wa"><MessageCircle size={15} /> WhatsApp</a>
            </div>
          </nav>
        </div>
      </header>

      <main>
        {/* CINEMATIC VIDEO HERO (HIGHLIGHT VIDEO) */}
        <section className="m-hero">
          <Reel />
          <div className="wrap">
            <div className="m-kicker" data-enter>Smart Real Estate Platform &nbsp; / &nbsp; DNS Homes, Bihar</div>
            <h1>
              {headlines.modern.map((line) => (
                <span key={line}><b data-title>{line}</b>{' '}</span>
              ))}
            </h1>
            <div data-enter>
              <p>
                Explore interactive plot maps, smart recommendations, virtual flythrough tours, calculators, and live booking previews across Patna, Saran &amp; Rajgir.
              </p>
              <div className="m-buttons">
                <a className="action" href="#plot-map">Explore Plot Map <ArrowDown size={18} /></a>
                <a className="m-line" href="#tour">Watch Walkthrough <ArrowUpRight size={17} /></a>
              </div>
            </div>
          </div>
          <a className="m-scroll" href="#about"><ArrowDown size={18} /> Scroll to explore</a>
        </section>

        {/* BRAND STORY & PARALLAX PANORAMA */}
        <section id="about" className="wrap space-y">
          <div className="m-two" data-reveal>
            <div className="m-kicker">About {company.short}</div>
            <div>
              <h2>From a plot to a place of your own.</h2>
              <p>{company.about}</p>
            </div>
          </div>
          <div className="m-pano" data-mask>
            <div data-parallax><Picture photo={photos.aerial} sizes="100vw" /></div>
          </div>
          <dl className="m-numbers" data-reveal>
            {portfolio.map(([n, label]) => (
              <div key={label}><dt>{label}</dt><dd>0{n}</dd></div>
            ))}
          </dl>
        </section>

        {/* INTERACTIVE PLOT LAYOUT MAP */}
        <section id="plot-map" className="pm-section pm-surface-alt">
          <div className="wrap">
            <div className="pm-sec-head" data-reveal>
              <div>
                <div className="m-kicker">Clickable Township Inventory</div>
                <h2>Interactive Plot Map.</h2>
              </div>
              <p>Switch townships, filter by status, and click any numbered plot for instant pricing, dimensions, wishlist save, or booking request.</p>
            </div>
            <InteractivePlotMap
              townships={townships}
              wishlist={wishlist}
              onToggleWishlist={toggleWishlist}
              onBookPlot={jumpToBooking}
            />
          </div>
        </section>

        {/* VIRTUAL PROPERTY TOUR (HIGHLIGHT VIDEO 2!) */}
        <section id="tour" className="wrap pm-section">
          <div className="pm-sec-head" data-reveal>
            <div>
              <div className="m-kicker">Virtual Property Tour</div>
              <h2>Walk the avenues.</h2>
            </div>
            <p>Powered by real client walkthrough films — featuring the 3D township plot avenue flythrough (Highlight Video 2).</p>
          </div>
          <VirtualTourSection />
        </section>

        {/* INTERACTIVE PROJECT MASTER PLAN */}
        <section id="master-plan" className="pm-section pm-surface-light">
          <div className="wrap">
            <div className="pm-sec-head" data-reveal>
              <div>
                <div className="m-kicker">Interactive Blueprint</div>
                <h2>Master Plan Explorer.</h2>
              </div>
              <p>Select any zone across Harmony Heights to inspect authentic tower configurations, courtyard amenities, and security access.</p>
            </div>
            <MasterPlanViewer />
          </div>
        </section>

        {/* SMART PROPERTY RECOMMENDATIONS */}
        <section id="recommend" className="wrap pm-section">
          <div className="pm-sec-head" data-reveal>
            <div>
              <div className="m-kicker">Rule-Based Discovery</div>
              <h2>Smart Recommendations.</h2>
            </div>
            <p>Set your purpose, budget, and preferred corridor to instantly surface the top matching DNS Homes options.</p>
          </div>
          <SmartRecommendations
            listings={listings}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onInspect={setInspectListing}
          />
        </section>

        {/* SEARCHABLE LISTINGS + WISHLIST + COMPARE */}
        <section id="plots" className="pm-section pm-surface-light">
          <div className="wrap">
            <div className="pm-sec-head" data-reveal>
              <div>
                <div className="m-kicker">Dynamic Property Directory</div>
                <h2>Browse &amp; Compare.</h2>
              </div>
              <p>Search across apartments and residential plots, save favourites to your wishlist, compare up to three side by side, or download brochure PDFs.</p>
            </div>

            <div className="pm-filter-bar">
              <label className="pm-search-input">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search project, tower, location..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search premium listings"
                />
              </label>
              <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value as typeof kindFilter)} aria-label="Filter type">
                <option value="All">All Types</option>
                <option value="Apartments">Apartments</option>
                <option value="Plots">Plots</option>
              </select>
              <select value={locFilter} onChange={(e) => setLocFilter(e.target.value)} aria-label="Filter location">
                <option value="All Locations">All Locations</option>
                <option value="Neora, Patna">Neora, Patna</option>
                <option value="Telmar Rd, Karauta">Telmar Rd, Karauta</option>
                <option value="Ekma, Saran">Ekma, Saran</option>
                <option value="Rajgir">Rajgir</option>
              </select>
              <select value={budgetFilter} onChange={(e) => setBudgetFilter(e.target.value)} aria-label="Filter budget">
                <option value="all">Any Budget</option>
                <option value="under15">Under ₹15 L</option>
                <option value="15to30">₹15 L – ₹30 L</option>
                <option value="30plus">₹30 L+</option>
              </select>
              <select value={sizeFilter} onChange={(e) => setSizeFilter(e.target.value)} aria-label="Filter size">
                <option value="all">Any Size</option>
                <option value="small">Up to 1,000 ft²</option>
                <option value="mid">1,001 – 1,800 ft²</option>
                <option value="large">1,800+ ft²</option>
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'All' | PropertyStatus)} aria-label="Filter status">
                <option value="All">All Status</option>
                <option value="Available">Available</option>
                <option value="Booked">Booked</option>
                <option value="Sold">Sold</option>
              </select>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} aria-label="Sort listings">
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low–High</option>
                <option value="price-desc">Price: High–Low</option>
                <option value="size-asc">Smallest First</option>
                <option value="size-desc">Largest First</option>
              </select>
              {(query || kindFilter !== 'All' || locFilter !== 'All Locations' || sizeFilter !== 'all' || statusFilter !== 'All' || budgetFilter !== 'all' || sortBy !== 'featured') && (
                <button
                  type="button"
                  className="pm-reset-link"
                  onClick={() => {
                    setQuery('');
                    setKindFilter('All');
                    setLocFilter('All Locations');
                    setSizeFilter('all');
                    setStatusFilter('All');
                    setBudgetFilter('all');
                    setSortBy('featured');
                  }}
                >
                  <RotateCcw size={14} /> Reset
                </button>
              )}
            </div>

            <div className="pm-dir-grid">
              {filtered.map((item) => {
                const saved = wishlist.includes(item.id);
                const cmp = compareIds.includes(item.id);
                return (
                  <article key={item.id} className="pm-dir-card">
                    <div className="pm-dir-media">
                      <Image src={item.image.src} alt={item.image.alt} fill sizes="(max-width: 760px) 100vw, 33vw" className="object-cover" />
                      <span className="pm-badge" data-status={item.status.toLowerCase()}>{item.status}</span>
                      <button
                        type="button"
                        className="pm-heart-btn"
                        aria-pressed={saved}
                        aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
                        onClick={() => toggleWishlist(item.id)}
                      >
                        <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <div className="pm-dir-body">
                      <span className="pm-dir-proj">{item.project} · {item.kind}</span>
                      <h3>{item.title}</h3>
                      <p className="pm-dir-loc"><MapPin size={13} /> {item.locationGroup}</p>
                      <div className="pm-dir-price">
                        <strong>{formatLakhs(item.priceINR)}</strong>
                        <span>{item.areaSqFt.toLocaleString('en-IN')} sq ft</span>
                      </div>
                      <div className="pm-dir-actions">
                        <button type="button" className="pm-btn-dark" onClick={() => setInspectListing(item)}>
                          Details <ArrowRight size={14} />
                        </button>
                        <button type="button" className="pm-icon-sq" aria-pressed={cmp} onClick={() => toggleCompare(item.id)} title="Compare">
                          <GitCompareArrows size={15} />
                        </button>
                        <a href={item.brochureUrl} download={item.brochureName} className="pm-icon-sq" title="Download brochure PDF">
                          <Download size={15} />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="pm-brochure-strip">
              {brochures.map((b) => (
                <a key={b.id} href={b.url} download={b.fileName} className="pm-brochure-pill">
                  <Download size={14} /> <span>{b.project} PDF</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* FINANCIAL CALCULATORS SUITE */}
        <section id="calculators" className="wrap pm-section">
          <div className="pm-sec-head" data-reveal>
            <div>
              <div className="m-kicker">Instant Planning Tools</div>
              <h2>Price, EMI &amp; Down Payment.</h2>
            </div>
            <p>Plan your purchase with instant plot pricing, monthly EMI breakdown, down payment readiness, and Bihar area unit conversion.</p>
          </div>
          <FinancialSuite listings={listings} />
        </section>

        {/* CLASSIC & PROFESSIONAL PARITY: SPECIFICATIONS & WHY CHOOSE US */}
        <section id="highlights" className="wrap pm-section">
          <div className="pm-sec-head" data-reveal>
            <div>
              <div className="m-kicker">Project Highlights &amp; Why Choose Us</div>
              <h2>Inside the plan.</h2>
            </div>
            <p>Verified Harmony Heights tower specifications paired with interactive township planning highlights.</p>
          </div>
          <Explorer />

          <div className="pm-parity-grid">
            <div className="pm-parity-card">
              <h3>Harmony Heights Tower Breakdown</h3>
              <div className="pm-table-scroll">
                <table className="pm-table pm-table-compact">
                  <thead>
                    <tr><th>Tower</th><th>Floors</th><th>Unit</th><th>SBUA</th><th>Carpet</th></tr>
                  </thead>
                  <tbody>
                    {heightsTowers.map((t) => (
                      <tr key={t.tower}>
                        <td><strong>{t.tower}</strong></td>
                        <td>{t.floors}</td>
                        <td>{t.unit}</td>
                        <td className="pm-mono">{t.sbua}</td>
                        <td className="pm-mono">{t.carpet}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="pm-parity-card">
              <h3>Standard Building Specifications</h3>
              <ul className="pm-specs-mini">
                {heightsSpecs.map((s) => (
                  <li key={s.label}>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <div><strong>{s.label}</strong><span>{s.detail}</span></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pm-why-row">
            <article><MapPin size={20} /><h4>Strategic Locations</h4><p>Near Neora Station, Bihta Airport, Rajgir Corridor, Ekma Station &amp; Nalanda University.</p></article>
            <article><ShieldCheck size={20} /><h4>Verified Specs</h4><p>Tower dimensions, plot tables, and brochure PDFs straight from client documents.</p></article>
            <article><Leaf size={20} /><h4>Green Planning</h4><p>Floral pathways, parks, wide internal roads, CCTV access &amp; EV charging.</p></article>
          </div>
        </section>

        {/* INTERACTIVE LOCATION & VERIFIED FACILITIES EXPLORER */}
        <section id="location" className="pm-section pm-surface-alt">
          <div className="wrap">
            <div className="pm-sec-head" data-reveal>
              <div>
                <div className="m-kicker">Connectivity &amp; Landmarks</div>
                <h2>Location Explorer.</h2>
              </div>
              <p>Inspect project locations on Google Maps and filter verified transit hubs, schools, hospitals, and landmarks.</p>
            </div>
            <LocationExplorer />
          </div>
        </section>

        {/* CINEMATIC IMAGE & VIDEO GALLERY */}
        <section id="gallery" className="wrap pm-section">
          <div className="pm-sec-head" data-reveal>
            <div>
              <div className="m-kicker">Film &amp; Photography</div>
              <h2>In focus.</h2>
            </div>
            <p>Click any photo or film tile to open the full-screen cinematic viewer.</p>
          </div>
          <CinematicGallery />
        </section>

        {/* BOOKING REQUEST INTERFACE */}
        <section className="pm-section pm-surface-alt">
          <div className="wrap">
            <PremiumBooking
              preselected={bookingTarget}
              listings={listings}
              onAddFollowUp={addFollowUp}
              onAddCustomerBooking={(entry) => setCustomerBookings((prev) => [entry, ...prev])}
            />
          </div>
        </section>

        {/* 4-TAB EXECUTIVE & CUSTOMER DASHBOARD SUITE */}
        <section id="dashboards" className="wrap pm-section">
          <div className="pm-sec-head" data-reveal>
            <div>
              <div className="m-kicker">Complete Digital Business Solution</div>
              <h2>Analytics, CRM &amp; Portals.</h2>
            </div>
            <p>Explore the Sales Analytics dashboard, Lead Management CRM &amp; Follow-Ups, unified Inventory Manager, and Customer Portal preview.</p>
          </div>
          <ExecutiveDashboards
            listings={listings}
            townships={townships}
            wishlist={wishlist}
            followUps={followUps}
            customerBookings={customerBookings}
            onUpdateListingStatus={updateListingStatus}
            onUpdatePlotStatus={updatePlotStatus}
            onUpdateFollowUpStage={(id, stage) =>
              setFollowUps((prev) => prev.map((f) => (f.id === id ? { ...f, stage } : f)))
            }
            onUpdateFollowUpDate={(id, nextFollowUp) =>
              setFollowUps((prev) => prev.map((f) => (f.id === id ? { ...f, nextFollowUp } : f)))
            }
            onRemoveWishlist={toggleWishlist}
          />
        </section>
      </main>

      {/* FOOTER */}
      <footer className="pm-footer">
        <div className="wrap">
          <div className="pm-footer-grid">
            <div>
              <Logo />
              <h3>{company.name}</h3>
              <p className="pm-foot-tag">“{company.tagline}”</p>
              <p className="pm-foot-addr">{company.office}</p>
            </div>
            <div>
              <h4>Platform</h4>
              <nav aria-label="Footer navigation">
                {navLinks.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
                <a href="#recommend">Smart Matcher</a>
                <a href="#visit">Book Visit</a>
              </nav>
            </div>
            <div>
              <h4>Projects</h4>
              <ul>
                {projects.map((p) => <li key={p.name}><a href="#plots">{p.name}</a></li>)}
              </ul>
            </div>
            <div>
              <h4>Connect</h4>
              <ul className="pm-foot-contact">
                <li><Phone size={14} /><a href={phoneUrl()}>{company.phone}</a></li>
                <li><MessageCircle size={14} /><a href={whatsappUrl('Hello DNS Homes, I have an enquiry.')} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
                <li><Mail size={14} /><a href={`mailto:${company.email}`}>{company.email}</a></li>
                <li><Globe size={14} /><span>{company.website}</span></li>
              </ul>
            </div>
          </div>
          <div className="pm-foot-base">
            <p>© {new Date().getFullYear()} {company.name}. {company.note}</p>
            <a className="round" aria-label="Back to top" href="#top"><ArrowUp size={18} /></a>
          </div>
        </div>
      </footer>

      {/* STICKY COMPARE TRAY */}
      {compareIds.length > 0 && (
        <div className="pm-cmp-tray" role="region" aria-label="Comparison bar">
          <span><GitCompareArrows size={15} /> {compareIds.length}/3 selected</span>
          <button type="button" className="pm-btn-lime" onClick={() => setCompareOpen(true)}>Compare</button>
          <button type="button" className="pm-reset-link" onClick={() => setCompareIds([])}>Clear</button>
        </div>
      )}

      {/* FLOATING WHATSAPP */}
      <a
        href={whatsappUrl('Hello DNS Homes, I would like a guided tour of your available plots and apartments.')}
        target="_blank"
        rel="noopener noreferrer"
        className="pm-wa-float"
        data-lifted={compareIds.length > 0}
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={20} />
        <span>WhatsApp</span>
      </a>

      {/* WISHLIST DRAWER */}
      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        items={wishlistItems}
        onRemove={toggleWishlist}
        onRequestVisit={jumpToBooking}
      />

      {/* LISTING DETAIL MODAL (with Nearby, Compare, Wishlist & Project Enquiry) */}
      {inspectListing && (
        <div
          className="pm-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={inspectListing.title}
          onClick={() => {
            setInspectListing(null);
            setModalSent(false);
          }}
        >
          <div className="pm-drawer pm-drawer-wide" onClick={(e) => e.stopPropagation()}>
            <div className="pm-drawer-head">
              <div>
                <span className="pm-insp-kicker">{inspectListing.project} · {inspectListing.id}</span>
                <h3>{inspectListing.title}</h3>
              </div>
              <button
                type="button"
                className="round"
                onClick={() => {
                  setInspectListing(null);
                  setModalSent(false);
                }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="pm-detail-pic">
              <Image src={inspectListing.image.src} alt={inspectListing.image.alt} fill className="object-cover" />
              <span className="pm-badge" data-status={inspectListing.status.toLowerCase()}>{inspectListing.status}</span>
            </div>
            <p className="pm-detail-desc">{inspectListing.description}</p>
            <dl className="pm-insp-specs">
              <div><dt>Indicative Price</dt><dd>{formatLakhs(inspectListing.priceINR)} ({formatINR(inspectListing.ratePerSqFt)}/ft²)</dd></div>
              <div><dt>Dimensions</dt><dd>{inspectListing.dimensions}</dd></div>
              <div><dt>Location</dt><dd>{inspectListing.location}</dd></div>
              <div><dt>Facing</dt><dd>{inspectListing.facing}</dd></div>
            </dl>
            <ul className="pm-modal-nearby">
              {inspectListing.nearby.map(([place, dist]) => (
                <li key={place}><span>{place}</span><strong>{dist}</strong></li>
              ))}
            </ul>
            <div className="pm-modal-btn-row">
              <button type="button" className="pm-btn-lime" onClick={() => { const t = inspectListing.title; setInspectListing(null); setModalSent(false); jumpToBooking(t); }}>
                Book Visit / Tour <ArrowRight size={15} />
              </button>
              <button type="button" className="pm-btn-ghost" onClick={() => toggleWishlist(inspectListing.id)}>
                <Heart size={15} fill={wishlist.includes(inspectListing.id) ? 'currentColor' : 'none'} />
                {wishlist.includes(inspectListing.id) ? 'Saved' : 'Wishlist'}
              </button>
              <button type="button" className="pm-btn-ghost" onClick={() => toggleCompare(inspectListing.id)}>
                <GitCompareArrows size={15} /> {compareIds.includes(inspectListing.id) ? 'Compared' : 'Compare'}
              </button>
              <a href={inspectListing.brochureUrl} download={inspectListing.brochureName} className="pm-btn-ghost">
                <Download size={15} /> Brochure PDF
              </a>
              <a href={whatsappUrl(`Hello DNS Homes, please share details for ${inspectListing.title} (${inspectListing.id}).`)} target="_blank" rel="noopener noreferrer" className="pm-btn-wa">
                <MessageCircle size={15} /> WhatsApp
              </a>
            </div>
            <div className="pm-modal-enq">
              <h4>Project-Specific Enquiry</h4>
              {!modalSent ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!e.currentTarget.reportValidity()) return;
                    addFollowUp({
                      name: modalName,
                      phone: modalPhone,
                      project: `${inspectListing.project} · ${inspectListing.id}`,
                      source: 'Enquiry Form',
                      stage: 'New',
                      nextFollowUp: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
                      note: `Enquired from ${inspectListing.title} detail modal.`,
                    });
                    setModalSent(true);
                  }}
                >
                  <div className="pm-form-2">
                    <input required type="text" minLength={2} placeholder="Your name" value={modalName} onChange={(e) => setModalName(e.target.value)} />
                    <input required type="tel" pattern="[+]?(?:[0-9] *){7,15}" placeholder="+91 00000 00000" value={modalPhone} onChange={(e) => setModalPhone(e.target.value)} />
                  </div>
                  <button type="submit" className="pm-btn-lime">
                    <Send size={14} /> Send Enquiry to CRM Preview
                  </button>
                </form>
              ) : (
                <p className="pm-modal-sent"><Check size={16} /> Enquiry added live to the Lead CRM &amp; Follow-Ups tab.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COMPARE MODAL */}
      {compareOpen && compareItems.length > 0 && (
        <div className="pm-overlay" role="dialog" aria-modal="true" aria-label="Compare properties" onClick={() => setCompareOpen(false)}>
          <div className="pm-drawer pm-drawer-wide" onClick={(e) => e.stopPropagation()}>
            <div className="pm-drawer-head">
              <h3>Compare Selected Properties ({compareItems.length})</h3>
              <button type="button" className="round" onClick={() => setCompareOpen(false)} aria-label="Close"><X size={18} /></button>
            </div>
            <div className="pm-table-scroll">
              <table className="pm-table">
                <thead>
                  <tr>
                    <th>Spec</th>
                    {compareItems.map((l) => <th key={l.id}>{l.title}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr><th>Project</th>{compareItems.map((l) => <td key={l.id}>{l.project}</td>)}</tr>
                  <tr><th>Status</th>{compareItems.map((l) => <td key={l.id}>{l.status}</td>)}</tr>
                  <tr><th>Area</th>{compareItems.map((l) => <td key={l.id}>{l.areaSqFt.toLocaleString('en-IN')} ft²</td>)}</tr>
                  <tr><th>Est. Price</th>{compareItems.map((l) => <td key={l.id}>{formatLakhs(l.priceINR)}</td>)}</tr>
                  <tr><th>Dimensions</th>{compareItems.map((l) => <td key={l.id}>{l.dimensions}</td>)}</tr>
                  <tr><th>Facing</th>{compareItems.map((l) => <td key={l.id}>{l.facing}</td>)}</tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
