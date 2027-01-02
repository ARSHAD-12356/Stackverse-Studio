'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  Expand,
  Film,
  Play,
  Ruler,
  X,
} from 'lucide-react';
import {
  areaUnits,
  formatINR,
  formatLakhs,
  propertyVideos,
  type Listing,
} from '@/config/clients/dns-inventory';
import { photos, type Photo } from '@/config/client';

export function PriceCalculator({ listings }: { listings: Listing[] }) {
  const [presetId, setPresetId] = useState(listings[4]?.id ?? listings[0].id);
  const [area, setArea] = useState(1200);
  const [rate, setRate] = useState(1350);
  const [plcPct, setPlcPct] = useState(5);
  const [chargesPct, setChargesPct] = useState(7);
  const [downPct, setDownPct] = useState(20);
  const [tenureYrs, setTenureYrs] = useState(15);
  const [interestPct, setInterestPct] = useState(8.75);

  function applyPreset(id: string) {
    setPresetId(id);
    const found = listings.find((l) => l.id === id);
    if (found) {
      setArea(found.areaSqFt);
      setRate(found.ratePerSqFt);
    }
  }

  const baseCost = area * rate;
  const plcCost = baseCost * (plcPct / 100);
  const chargeCost = (baseCost + plcCost) * (chargesPct / 100);
  const totalCost = baseCost + plcCost + chargeCost;
  const downPayment = totalCost * (downPct / 100);
  const loanPrincipal = Math.max(0, totalCost - downPayment);
  const monthlyRate = interestPct / 12 / 100;
  const months = tenureYrs * 12;
  const emi =
    loanPrincipal > 0 && monthlyRate > 0
      ? (loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1)
      : loanPrincipal / Math.max(1, months);

  const baseShare = totalCost > 0 ? (baseCost / totalCost) * 100 : 100;
  const plcShare = totalCost > 0 ? (plcCost / totalCost) * 100 : 0;
  const chargeShare = totalCost > 0 ? (chargeCost / totalCost) * 100 : 0;

  return (
    <div className="pr-tool-card">
      <div className="pr-tool-head">
        <span className="pr-tool-icon">
          <Calculator size={19} aria-hidden="true" />
        </span>
        <div>
          <h3>Plot &amp; Property Price Calculator</h3>
          <p>Estimate total cost, charges, down payment, and indicative monthly EMI.</p>
        </div>
      </div>

      <div className="pr-calc-body">
        <label className="pr-field pr-span-2">
          <span>Quick-fill from listing</span>
          <select value={presetId} onChange={(e) => applyPreset(e.target.value)}>
            {listings.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title} ({l.areaSqFt.toLocaleString('en-IN')} sq ft @ {formatINR(l.ratePerSqFt)}/sq ft)
              </option>
            ))}
          </select>
        </label>

        <label className="pr-field">
          <span>Area (sq ft)</span>
          <input
            type="number"
            min={300}
            max={10000}
            step={50}
            value={area}
            onChange={(e) => setArea(Math.max(0, Number(e.target.value) || 0))}
          />
        </label>

        <label className="pr-field">
          <span>Rate (₹ / sq ft)</span>
          <input
            type="number"
            min={500}
            max={25000}
            step={50}
            value={rate}
            onChange={(e) => setRate(Math.max(0, Number(e.target.value) || 0))}
          />
        </label>

        <label className="pr-field">
          <span>PLC (corner / park): {plcPct}%</span>
          <input
            type="range"
            min={0}
            max={15}
            step={1}
            value={plcPct}
            onChange={(e) => setPlcPct(Number(e.target.value))}
          />
        </label>

        <label className="pr-field">
          <span>Reg. / Govt. charges: {chargesPct}%</span>
          <input
            type="range"
            min={0}
            max={15}
            step={0.5}
            value={chargesPct}
            onChange={(e) => setChargesPct(Number(e.target.value))}
          />
        </label>

        <label className="pr-field">
          <span>Down payment: {downPct}%</span>
          <input
            type="range"
            min={10}
            max={80}
            step={5}
            value={downPct}
            onChange={(e) => setDownPct(Number(e.target.value))}
          />
        </label>

        <div className="pr-mini-pair">
          <label className="pr-field">
            <span>Tenure (yrs)</span>
            <select value={tenureYrs} onChange={(e) => setTenureYrs(Number(e.target.value))}>
              {[5, 10, 15, 20, 25].map((y) => (
                <option key={y} value={y}>{y} yrs</option>
              ))}
            </select>
          </label>
          <label className="pr-field">
            <span>Rate (%)</span>
            <input
              type="number"
              min={6}
              max={15}
              step={0.25}
              value={interestPct}
              onChange={(e) => setInterestPct(Math.max(1, Number(e.target.value) || 8.5))}
            />
          </label>
        </div>
      </div>

      <div className="pr-calc-output">
        <div className="pr-output-top">
          <div>
            <span>Estimated All-In Price</span>
            <strong>{formatINR(totalCost)}</strong>
            <small>{formatLakhs(totalCost)} approx.</small>
          </div>
          <div className="pr-output-emi">
            <span>Indicative EMI ({tenureYrs} yrs)</span>
            <strong>{formatINR(emi)}/mo</strong>
            <small>Loan: {formatLakhs(loanPrincipal)}</small>
          </div>
        </div>

        <div className="pr-bar" aria-hidden="true">
          <i style={{ width: `${baseShare}%` }} className="pr-bar-base" />
          <i style={{ width: `${plcShare}%` }} className="pr-bar-plc" />
          <i style={{ width: `${chargeShare}%` }} className="pr-bar-chg" />
        </div>

        <dl className="pr-breakdown">
          <div>
            <dt><i className="pr-dot pr-bar-base" />Base Cost</dt>
            <dd>{formatINR(baseCost)}</dd>
          </div>
          <div>
            <dt><i className="pr-dot pr-bar-plc" />PLC ({plcPct}%)</dt>
            <dd>{formatINR(plcCost)}</dd>
          </div>
          <div>
            <dt><i className="pr-dot pr-bar-chg" />Est. Charges ({chargesPct}%)</dt>
            <dd>{formatINR(chargeCost)}</dd>
          </div>
          <div>
            <dt>Down Payment ({downPct}%)</dt>
            <dd>{formatINR(downPayment)}</dd>
          </div>
        </dl>
        <p className="pr-disclaimer">Indicative estimate using sample frontend rates. Confirm official price sheets, PLC &amp; taxes with DNS Homes.</p>
      </div>
    </div>
  );
}

export function AreaConverter() {
  const [value, setValue] = useState('1200');
  const [fromUnit, setFromUnit] = useState<string>('sqft');

  const numericValue = Math.max(0, parseFloat(value) || 0);
  const fromFactor = areaUnits.find((u) => u.key === fromUnit)?.factorToSqFt ?? 1;
  const sqFtTotal = numericValue * fromFactor;

  const quickPresets = [
    { label: '600 sq ft', val: '600', unit: 'sqft' },
    { label: '1,200 sq ft', val: '1200', unit: 'sqft' },
    { label: '1,800 sq ft', val: '1800', unit: 'sqft' },
    { label: '1 Katha', val: '1', unit: 'katha' },
    { label: '5 Dismil', val: '5', unit: 'dismil' },
  ];

  return (
    <div className="pr-tool-card">
      <div className="pr-tool-head">
        <span className="pr-tool-icon">
          <Ruler size={19} aria-hidden="true" />
        </span>
        <div>
          <h3>Plot Area Unit Converter</h3>
          <p>Instant conversions including Bihar standard Katha, Dismil, Bigha &amp; Gaj.</p>
        </div>
      </div>

      <div className="pr-conv-input-row">
        <label className="pr-field">
          <span>Enter Area Value</span>
          <input
            type="number"
            min={0}
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. 1200"
          />
        </label>

        <label className="pr-field">
          <span>Unit</span>
          <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)}>
            {areaUnits.map((u) => (
              <option key={u.key} value={u.key}>
                {u.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="pr-chip-row" aria-label="Common plot size presets">
        {quickPresets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="pr-mini-chip"
            aria-pressed={value === preset.val && fromUnit === preset.unit}
            onClick={() => {
              setValue(preset.val);
              setFromUnit(preset.unit);
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="pr-conv-grid">
        {areaUnits.map((unit) => {
          const converted = sqFtTotal / unit.factorToSqFt;
          const formatted =
            converted === 0
              ? '0'
              : converted >= 100
                ? converted.toLocaleString('en-IN', { maximumFractionDigits: 2 })
                : converted.toLocaleString('en-IN', { maximumFractionDigits: 4 });
          return (
            <div key={unit.key} className="pr-conv-tile" data-active={unit.key === fromUnit}>
              <span>{unit.label}</span>
              <strong>{formatted}</strong>
            </div>
          );
        })}
      </div>

      <div className="pr-conv-note">
        <ArrowLeftRight size={14} aria-hidden="true" />
        <span>Patna standard: 1 Katha = 1,361 sq ft · 1 Dismil = 435.6 sq ft · 1 Gaj = 9 sq ft.</span>
      </div>
    </div>
  );
}

export function VideoShowcase() {
  const [activeId, setActiveId] = useState<string>(propertyVideos[0].id);
  const active = propertyVideos.find((v) => v.id === activeId) ?? propertyVideos[0];

  return (
    <div className="pr-video-grid">
      <div className="pr-video-player">
        <video
          key={active.src}
          controls
          playsInline
          preload="metadata"
          poster={active.poster}
          src={active.src}
          aria-label={active.title}
        />
        <div className="pr-video-meta">
          <span className="lux-label">{active.project}</span>
          <h3>{active.title}</h3>
          <p>{active.description}</p>
        </div>
      </div>

      <div className="pr-video-list" role="tablist" aria-label="Select property video">
        {propertyVideos.map((vid, idx) => (
          <button
            key={vid.id}
            type="button"
            role="tab"
            aria-selected={vid.id === active.id}
            className="pr-video-item"
            onClick={() => setActiveId(vid.id)}
          >
            <div className="pr-video-thumb">
              <Image src={vid.poster} alt={vid.title} fill sizes="(max-width: 820px) 40vw, 180px" className="object-cover" />
              <span className="pr-play-dot">
                <Play size={14} fill="currentColor" aria-hidden="true" />
              </span>
            </div>
            <div>
              <span className="pr-video-idx">
                <Film size={12} aria-hidden="true" /> 0{idx + 1} · {vid.duration}
              </span>
              <strong>{vid.title}</strong>
              <small>{vid.project}</small>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

type GalleryItem = Photo & { category: 'Exteriors' | 'Interiors' | 'Amenities' | 'Floor Plans' };

const galleryItems: GalleryItem[] = [
  { ...photos.dusk, category: 'Exteriors' },
  { ...photos.heights, category: 'Exteriors' },
  { ...photos.aerial, category: 'Exteriors' },
  { ...photos.night, category: 'Exteriors' },
  { ...photos.living, category: 'Interiors' },
  { ...photos.balcony, category: 'Interiors' },
  { ...photos.pool, category: 'Amenities' },
  { ...photos.clubhouse, category: 'Amenities' },
  { ...photos.garden, category: 'Amenities' },
  { ...photos.floor, category: 'Floor Plans' },
  { ...photos.ahana, category: 'Exteriors' },
  { ...photos.ekma, category: 'Exteriors' },
];

const galleryCats = ['All', 'Exteriors', 'Interiors', 'Amenities', 'Floor Plans'] as const;

export function CategorizedGallery() {
  const [cat, setCat] = useState<(typeof galleryCats)[number]>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const visible = cat === 'All' ? galleryItems : galleryItems.filter((item) => item.category === cat);
  const active = lightboxIdx !== null ? visible[lightboxIdx] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [active]);

  const step = (dir: number) =>
    setLightboxIdx((prev) => ((prev ?? 0) + dir + visible.length) % visible.length);

  return (
    <>
      <div className="pr-gallery-tabs" role="tablist" aria-label="Filter gallery images">
        {galleryCats.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            onClick={() => {
              setCat(c);
              setLightboxIdx(null);
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="pr-gallery-grid">
        {visible.map((item, i) => (
          <button
            key={item.src}
            type="button"
            className="pr-gal-tile"
            onClick={() => setLightboxIdx(i)}
            aria-label={`Enlarge ${item.alt}`}
          >
            <Image src={item.src} alt={item.alt} fill sizes="(max-width: 760px) 50vw, 25vw" className="object-cover" />
            <span className="pr-gal-cap">
              <small>{item.category}</small>
              <Expand size={15} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="viewbox"
        aria-label="Property gallery lightbox"
        onCancel={() => setLightboxIdx(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setLightboxIdx(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
      >
        {active && (
          <>
            <button type="button" className="round popup-close" onClick={() => setLightboxIdx(null)} aria-label="Close">
              <X size={20} />
            </button>
            <figure>
              <div className="view-media">
                <Image fill unoptimized src={active.src} alt={active.alt} className="object-contain" />
              </div>
              <figcaption>
                <button type="button" onClick={() => step(-1)} className="round" aria-label="Previous image">
                  <ArrowLeft size={18} />
                </button>
                <span aria-live="polite">
                  {String((lightboxIdx ?? 0) + 1).padStart(2, '0')} / {String(visible.length).padStart(2, '0')} · {active.alt}
                </span>
                <button type="button" onClick={() => step(1)} className="round" aria-label="Next image">
                  <ArrowRight size={18} />
                </button>
              </figcaption>
            </figure>
          </>
        )}
      </dialog>
    </>
  );
}
