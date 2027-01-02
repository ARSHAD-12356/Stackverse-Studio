'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Expand,
  Film,
  Heart,
  PiggyBank,
  Play,
  Ruler,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { photos, type Photo } from '@/config/client';
import {
  areaUnits,
  formatINR,
  formatLakhs,
  type Listing,
} from '@/config/clients/dns-inventory';
import { tourChapters } from '@/config/clients/dns-premium';

export function SmartRecommendations({
  listings,
  wishlist,
  onToggleWishlist,
  onInspect,
}: {
  listings: Listing[];
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onInspect: (listing: Listing) => void;
}) {
  const [goal, setGoal] = useState<'home' | 'invest' | 'starter'>('home');
  const [budget, setBudget] = useState<'under15' | '15to30' | '30plus' | 'any'>('any');
  const [region, setRegion] = useState<'any' | 'Patna' | 'Saran' | 'Rajgir'>('any');
  const [kind, setKind] = useState<'Any' | 'Apartments' | 'Plots'>('Any');

  const ranked = listings
    .map((l) => {
      let score = 50;
      const reasons: string[] = [];

      if (l.status === 'Available') {
        score += 18;
        reasons.push('Available now');
      } else if (l.status === 'Booked') {
        score += 4;
      } else {
        score -= 20;
      }

      if (kind !== 'Any' && l.kind === kind) {
        score += 16;
        reasons.push(`${l.kind} match`);
      }

      if (region !== 'any') {
        const hit =
          (region === 'Patna' && (l.locationGroup.includes('Patna') || l.locationGroup.includes('Karauta'))) ||
          (region === 'Saran' && l.locationGroup.includes('Saran')) ||
          (region === 'Rajgir' && l.locationGroup.includes('Rajgir'));
        if (hit) {
          score += 16;
          reasons.push(`Located in ${region}`);
        }
      }

      if (budget !== 'any') {
        const fit =
          (budget === 'under15' && l.priceINR <= 1500000) ||
          (budget === '15to30' && l.priceINR >= 1500000 && l.priceINR <= 3000000) ||
          (budget === '30plus' && l.priceINR >= 3000000);
        if (fit) {
          score += 18;
          reasons.push('Fits budget');
        } else {
          score -= 12;
        }
      }

      if (goal === 'home' && l.areaSqFt >= 1200) {
        score += 10;
        reasons.push('Family-sized layout');
      } else if (goal === 'invest' && l.kind === 'Plots') {
        score += 12;
        reasons.push('Plot appreciation zone');
      } else if (goal === 'starter' && l.priceINR <= 2000000) {
        score += 14;
        reasons.push('Accessible entry price');
      }

      return { listing: l, score: Math.min(99, Math.max(40, score)), reasons: reasons.slice(0, 3) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <div className="pm-rec-box">
      <div className="pm-rec-controls">
        <div className="pm-rec-head">
          <Sparkles size={18} aria-hidden="true" />
          <div>
            <h3>Smart Preference Matcher</h3>
            <p>Rule-based frontend recommendations ranked from your goal, budget, and preferred corridor.</p>
          </div>
        </div>

        <div className="pm-rec-filters">
          <label>
            <span>Primary Goal</span>
            <select value={goal} onChange={(e) => setGoal(e.target.value as typeof goal)}>
              <option value="home">Build / Move Family Home</option>
              <option value="invest">Long-Term Land Investment</option>
              <option value="starter">Starter / Compact Budget</option>
            </select>
          </label>
          <label>
            <span>Budget Range</span>
            <select value={budget} onChange={(e) => setBudget(e.target.value as typeof budget)}>
              <option value="any">Flexible Budget</option>
              <option value="under15">Under ₹15 L</option>
              <option value="15to30">₹15 L – ₹30 L</option>
              <option value="30plus">₹30 L+</option>
            </select>
          </label>
          <label>
            <span>Preferred Region</span>
            <select value={region} onChange={(e) => setRegion(e.target.value as typeof region)}>
              <option value="any">Any Corridor</option>
              <option value="Patna">Patna / Neora / Telmar Rd</option>
              <option value="Saran">Ekma, Saran</option>
              <option value="Rajgir">Rajgir</option>
            </select>
          </label>
          <label>
            <span>Property Type</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
              <option value="Any">Plots &amp; Apartments</option>
              <option value="Plots">Residential Plots</option>
              <option value="Apartments">Apartments</option>
            </select>
          </label>
        </div>
      </div>

      <div className="pm-rec-cards">
        {ranked.map(({ listing, score, reasons }) => {
          const saved = wishlist.includes(listing.id);
          return (
            <article key={listing.id} className="pm-rec-card">
              <div className="pm-rec-media">
                <Image src={listing.image.src} alt={listing.image.alt} fill sizes="(max-width: 820px) 100vw, 33vw" className="object-cover" />
                <span className="pm-match-pill">{score}% Match</span>
                <button
                  type="button"
                  className="pm-heart-btn"
                  aria-pressed={saved}
                  aria-label={saved ? `Remove ${listing.title} from wishlist` : `Save ${listing.title} to wishlist`}
                  onClick={() => onToggleWishlist(listing.id)}
                >
                  <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
                </button>
              </div>
              <div className="pm-rec-body">
                <span className="pm-insp-kicker">{listing.project} · {listing.status}</span>
                <h4>{listing.title}</h4>
                <strong>{formatLakhs(listing.priceINR)} <small>· {listing.areaSqFt.toLocaleString('en-IN')} sq ft</small></strong>
                <ul className="pm-reason-tags">
                  {reasons.map((r) => <li key={r}>{r}</li>)}
                </ul>
                <button type="button" className="pm-btn-lime pm-full" onClick={() => onInspect(listing)}>
                  Inspect Match <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <p className="pm-fine">Rule-based matching using frontend sample data — no external AI API used.</p>
    </div>
  );
}

export function FinancialSuite({ listings }: { listings: Listing[] }) {
  const [tab, setTab] = useState<'price' | 'emi' | 'down' | 'unit'>('price');

  // Plot Price state
  const [area, setArea] = useState(1200);
  const [rate, setRate] = useState(1350);
  const [plc, setPlc] = useState(5);
  const [reg, setReg] = useState(6);
  const baseCost = area * rate;
  const plcCost = baseCost * (plc / 100);
  const regCost = (baseCost + plcCost) * (reg / 100);
  const totalPrice = baseCost + plcCost + regCost;

  // EMI state
  const [loanAmt, setLoanAmt] = useState(3500000);
  const [interest, setInterest] = useState(8.75);
  const [tenure, setTenure] = useState(15);
  const mr = interest / 12 / 100;
  const n = tenure * 12;
  const emi = mr > 0 ? (loanAmt * mr * Math.pow(1 + mr, n)) / (Math.pow(1 + mr, n) - 1) : loanAmt / n;
  const totalPayable = emi * n;
  const totalInterest = Math.max(0, totalPayable - loanAmt);

  // Down Payment state
  const [targetPrice, setTargetPrice] = useState(2500000);
  const [dpPct, setDpPct] = useState(20);
  const [savingsNow, setSavingsNow] = useState(250000);
  const [monthlySave, setMonthlySave] = useState(25000);
  const dpTarget = targetPrice * (dpPct / 100);
  const gap = Math.max(0, dpTarget - savingsNow);
  const monthsToGoal = gap > 0 && monthlySave > 0 ? Math.ceil(gap / monthlySave) : 0;

  // Area Converter state
  const [convVal, setConvVal] = useState('1200');
  const [convUnit, setConvUnit] = useState('sqft');
  const factor = areaUnits.find((u) => u.key === convUnit)?.factorToSqFt ?? 1;
  const sqFtTotal = (parseFloat(convVal) || 0) * factor;

  return (
    <div className="pm-fin-shell">
      <div className="pm-fin-tabs" role="tablist" aria-label="Financial & land calculators">
        <button type="button" role="tab" aria-selected={tab === 'price'} onClick={() => setTab('price')}>
          <Calculator size={16} aria-hidden="true" /> Instant Plot Price
        </button>
        <button type="button" role="tab" aria-selected={tab === 'emi'} onClick={() => setTab('emi')}>
          <TrendingUp size={16} aria-hidden="true" /> EMI Calculator
        </button>
        <button type="button" role="tab" aria-selected={tab === 'down'} onClick={() => setTab('down')}>
          <PiggyBank size={16} aria-hidden="true" /> Down Payment Planner
        </button>
        <button type="button" role="tab" aria-selected={tab === 'unit'} onClick={() => setTab('unit')}>
          <Ruler size={16} aria-hidden="true" /> Bihar Unit Converter
        </button>
      </div>

      <div className="pm-fin-body">
        {tab === 'price' && (
          <div className="pm-fin-grid">
            <div className="pm-fin-inputs">
              <label>
                <span>Load from Listing</span>
                <select
                  onChange={(e) => {
                    const found = listings.find((l) => l.id === e.target.value);
                    if (found) {
                      setArea(found.areaSqFt);
                      setRate(found.ratePerSqFt);
                      setTargetPrice(found.priceINR);
                      setLoanAmt(Math.round(found.priceINR * 0.8));
                    }
                  }}
                >
                  {listings.map((l) => (
                    <option key={l.id} value={l.id}>{l.title} ({l.areaSqFt} sq ft)</option>
                  ))}
                </select>
              </label>
              <label><span>Area (sq ft)</span><input type="number" min={200} step={50} value={area} onChange={(e) => setArea(Math.max(0, Number(e.target.value) || 0))} /></label>
              <label><span>Rate (₹ / sq ft)</span><input type="number" min={400} step={50} value={rate} onChange={(e) => setRate(Math.max(0, Number(e.target.value) || 0))} /></label>
              <label><span>PLC (Corner/Park): {plc}%</span><input type="range" min={0} max={15} value={plc} onChange={(e) => setPlc(Number(e.target.value))} /></label>
              <label><span>Est. Reg. / Charges: {reg}%</span><input type="range" min={0} max={15} step={0.5} value={reg} onChange={(e) => setReg(Number(e.target.value))} /></label>
            </div>
            <div className="pm-fin-output">
              <span className="pm-insp-kicker">All-In Plot Price Estimate</span>
              <strong>{formatINR(totalPrice)}</strong>
              <small>{formatLakhs(totalPrice)} indicative total</small>
              <div className="pm-split-bar">
                <i style={{ width: `${(baseCost / Math.max(1, totalPrice)) * 100}%` }} className="pm-b1" />
                <i style={{ width: `${(plcCost / Math.max(1, totalPrice)) * 100}%` }} className="pm-b2" />
                <i style={{ width: `${(regCost / Math.max(1, totalPrice)) * 100}%` }} className="pm-b3" />
              </div>
              <dl>
                <div><dt>Base Cost</dt><dd>{formatINR(baseCost)}</dd></div>
                <div><dt>PLC ({plc}%)</dt><dd>{formatINR(plcCost)}</dd></div>
                <div><dt>Charges ({reg}%)</dt><dd>{formatINR(regCost)}</dd></div>
              </dl>
            </div>
          </div>
        )}

        {tab === 'emi' && (
          <div className="pm-fin-grid">
            <div className="pm-fin-inputs">
              <label><span>Loan Principal: {formatLakhs(loanAmt)}</span><input type="range" min={500000} max={10000000} step={100000} value={loanAmt} onChange={(e) => setLoanAmt(Number(e.target.value))} /></label>
              <label><span>Interest Rate: {interest}% p.a.</span><input type="range" min={6.5} max={13} step={0.25} value={interest} onChange={(e) => setInterest(Number(e.target.value))} /></label>
              <label><span>Tenure: {tenure} years</span><input type="range" min={5} max={30} step={1} value={tenure} onChange={(e) => setTenure(Number(e.target.value))} /></label>
            </div>
            <div className="pm-fin-output">
              <span className="pm-insp-kicker">Monthly EMI Estimate</span>
              <strong>{formatINR(emi)}<small>/mo</small></strong>
              <small>Over {tenure} years ({n} instalments)</small>
              <div className="pm-split-bar">
                <i style={{ width: `${(loanAmt / Math.max(1, totalPayable)) * 100}%` }} className="pm-b1" />
                <i style={{ width: `${(totalInterest / Math.max(1, totalPayable)) * 100}%` }} className="pm-b2" />
              </div>
              <dl>
                <div><dt>Principal Loan</dt><dd>{formatINR(loanAmt)}</dd></div>
                <div><dt>Total Interest</dt><dd>{formatINR(totalInterest)}</dd></div>
                <div><dt>Total Payable</dt><dd>{formatINR(totalPayable)}</dd></div>
              </dl>
            </div>
          </div>
        )}

        {tab === 'down' && (
          <div className="pm-fin-grid">
            <div className="pm-fin-inputs">
              <label><span>Property Target Price (₹)</span><input type="number" min={500000} step={100000} value={targetPrice} onChange={(e) => setTargetPrice(Math.max(0, Number(e.target.value) || 0))} /></label>
              <label><span>Target Down Payment: {dpPct}%</span><input type="range" min={10} max={60} step={5} value={dpPct} onChange={(e) => setDpPct(Number(e.target.value))} /></label>
              <label><span>Savings Available Now (₹)</span><input type="number" min={0} step={25000} value={savingsNow} onChange={(e) => setSavingsNow(Math.max(0, Number(e.target.value) || 0))} /></label>
              <label><span>Monthly Saving Plan (₹)</span><input type="number" min={0} step={5000} value={monthlySave} onChange={(e) => setMonthlySave(Math.max(0, Number(e.target.value) || 0))} /></label>
            </div>
            <div className="pm-fin-output">
              <span className="pm-insp-kicker">Down Payment Readiness</span>
              <strong>{formatINR(dpTarget)}</strong>
              <small>{gap === 0 ? 'Target already covered!' : `Gap: ${formatINR(gap)} (~${monthsToGoal} months)`}</small>
              <div className="pm-split-bar">
                <i style={{ width: `${Math.min(100, (savingsNow / Math.max(1, dpTarget)) * 100)}%` }} className="pm-b1" />
              </div>
              <dl>
                <div><dt>Required Down Payment</dt><dd>{formatINR(dpTarget)}</dd></div>
                <div><dt>Remaining Savings Needed</dt><dd>{formatINR(gap)}</dd></div>
                <div><dt>Estimated Loan Required</dt><dd>{formatINR(Math.max(0, targetPrice - dpTarget))}</dd></div>
              </dl>
            </div>
          </div>
        )}

        {tab === 'unit' && (
          <div className="pm-unit-panel">
            <div className="pm-unit-row">
              <label><span>Area Value</span><input type="number" min={0} step="any" value={convVal} onChange={(e) => setConvVal(e.target.value)} /></label>
              <label>
                <span>From Unit</span>
                <select value={convUnit} onChange={(e) => setConvUnit(e.target.value)}>
                  {areaUnits.map((u) => <option key={u.key} value={u.key}>{u.label}</option>)}
                </select>
              </label>
            </div>
            <div className="pm-unit-grid">
              {areaUnits.map((u) => {
                const v = sqFtTotal / u.factorToSqFt;
                return (
                  <div key={u.key} data-active={u.key === convUnit}>
                    <span>{u.label}</span>
                    <strong>{v === 0 ? '0' : v.toLocaleString('en-IN', { maximumFractionDigits: v >= 100 ? 2 : 4 })}</strong>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <p className="pm-fine pm-fin-note">Indicative frontend calculations only. Confirm exact pricing, loan eligibility, and land measurement standards with DNS Homes.</p>
    </div>
  );
}

export function VirtualTourSection() {
  const [chapterId, setChapterId] = useState<string>(tourChapters[0].id);
  const active = tourChapters.find((c) => c.id === chapterId) ?? tourChapters[0];

  return (
    <div className="pm-tour-grid">
      <div className="pm-tour-stage">
        <video
          key={active.src}
          controls
          playsInline
          preload="metadata"
          poster={active.poster}
          src={active.src}
          aria-label={active.title}
        />
        <div className="pm-tour-caption">
          <span className="pm-insp-kicker">{active.badge}</span>
          <h3>{active.title}</h3>
          <p>{active.description}</p>
        </div>
      </div>

      <div className="pm-tour-chapters" role="tablist" aria-label="Virtual tour chapters">
        {tourChapters.map((ch) => (
          <button
            key={ch.id}
            type="button"
            role="tab"
            aria-selected={ch.id === active.id}
            onClick={() => setChapterId(ch.id)}
          >
            <div className="pm-ch-thumb">
              <Image src={ch.poster} alt={ch.title} fill sizes="(max-width: 820px) 40vw, 150px" className="object-cover" />
              <span className="pm-ch-play"><Play size={13} fill="currentColor" aria-hidden="true" /></span>
            </div>
            <div>
              <small><Film size={11} aria-hidden="true" /> {ch.badge}</small>
              <strong>{ch.title}</strong>
              <span>{ch.subtitle}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

const mediaGallery: (Photo & { video?: string; tag: string })[] = [
  { src: '/media/highlight-2.webp', alt: 'Township Plot Avenue Flythrough (Highlight Video 2)', video: '/media/highlight-2.mp4', tag: 'Tour Film' },
  { ...photos.heights, tag: 'Harmony Heights' },
  { ...photos.film, alt: 'Mountain Bliss Walkthrough Film', video: '/media/mountain-tour.mp4', tag: 'Site Video' },
  { ...photos.living, tag: 'Interiors' },
  { ...photos.pool, tag: 'Swimming Pool' },
  { ...photos.ahana, tag: 'Ahana Estate' },
  { ...photos.ekma, tag: 'Ekma City' },
  { ...photos.clubhouse, tag: 'Clubhouse' },
];

export function CinematicGallery() {
  const [idx, setIdx] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const active = idx !== null ? mediaGallery[idx] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [active]);

  const step = (n: number) => setIdx((p) => ((p ?? 0) + n + mediaGallery.length) % mediaGallery.length);

  return (
    <>
      <div className="pm-cine-grid">
        {mediaGallery.map((item, i) => (
          <button
            key={item.src}
            type="button"
            className="pm-cine-tile"
            onClick={() => setIdx(i)}
            aria-label={(item.video ? 'Play ' : 'Open ') + item.alt}
          >
            <Image src={item.src} alt={item.alt} fill sizes="(max-width: 760px) 50vw, 25vw" className="object-cover" />
            <span className="pm-cine-meta">
              <small>{item.tag}</small>
              <span className="pm-cine-icon">
                {item.video ? <Play size={14} fill="currentColor" /> : <Expand size={14} />}
              </span>
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="viewbox"
        aria-label="Cinematic image and video gallery"
        onCancel={() => setIdx(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setIdx(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
      >
        {active && (
          <>
            <button type="button" className="round popup-close" onClick={() => setIdx(null)} aria-label="Close">
              <X size={20} />
            </button>
            <figure>
              <div className="view-media">
                {active.video ? (
                  <video key={active.video} controls autoPlay playsInline muted src={active.video} poster={active.src} aria-label={active.alt} />
                ) : (
                  <Image fill unoptimized src={active.src} alt={active.alt} className="object-contain" />
                )}
              </div>
              <figcaption>
                <button type="button" onClick={() => step(-1)} className="round" aria-label="Previous"><ArrowLeft size={18} /></button>
                <span>{String((idx ?? 0) + 1).padStart(2, '0')} / {String(mediaGallery.length).padStart(2, '0')} · {active.alt}</span>
                <button type="button" onClick={() => step(1)} className="round" aria-label="Next"><ArrowRight size={18} /></button>
              </figcaption>
            </figure>
          </>
        )}
      </dialog>
    </>
  );
}
