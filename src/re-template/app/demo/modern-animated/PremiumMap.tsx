'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Building2,
  Compass,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Ruler,
  Trees,
  X,
} from 'lucide-react';
import { mapLocations, photos, whatsappUrl } from '@/config/client';
import { formatINR, formatLakhs, type PropertyStatus } from '@/config/clients/dns-inventory';
import {
  masterPlanZones,
  verifiedFacilities,
  type FacilityCategory,
  type PlotUnit,
  type TownshipLayout,
} from '@/config/clients/dns-premium';

export function InteractivePlotMap({
  townships,
  wishlist,
  onToggleWishlist,
  onBookPlot,
}: {
  townships: TownshipLayout[];
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onBookPlot: (label: string) => void;
}) {
  const [townId, setTownId] = useState<TownshipLayout['id']>('ahana');
  const [statusFilter, setStatusFilter] = useState<'All' | PropertyStatus>('All');
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(null);

  const active = townships.find((t) => t.id === townId) ?? townships[0];
  const selectedPlot: PlotUnit | null =
    active.plots.find((p) => p.id === selectedPlotId) ??
    active.plots.find((p) => p.status === 'Available') ??
    active.plots[0];

  const avail = active.plots.filter((p) => p.status === 'Available').length;
  const booked = active.plots.filter((p) => p.status === 'Booked').length;
  const sold = active.plots.filter((p) => p.status === 'Sold').length;

  const baseCost = selectedPlot.areaSqFt * selectedPlot.ratePerSqFt;
  const plcCost = selectedPlot.corner || selectedPlot.parkFacing ? baseCost * 0.05 : 0;
  const charges = (baseCost + plcCost) * 0.06;
  const allIn = baseCost + plcCost + charges;
  const katha = (selectedPlot.areaSqFt / 1361).toFixed(3);
  const isSaved = wishlist.includes(selectedPlot.id);

  return (
    <div className="pm-plot-wrap">
      <div className="pm-town-tabs" role="tablist" aria-label="Select township layout">
        {townships.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === active.id}
            onClick={() => {
              setTownId(t.id);
              setSelectedPlotId(null);
            }}
          >
            <strong>{t.name}</strong>
            <span>{t.location}</span>
          </button>
        ))}
      </div>

      <div className="pm-legend-bar">
        <div className="pm-status-pills" role="group" aria-label="Filter plot status">
          {(['All', 'Available', 'Booked', 'Sold'] as const).map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={statusFilter === st}
              data-st={st.toLowerCase()}
              onClick={() => setStatusFilter(st)}
            >
              {st === 'All' && `All (${active.plots.length})`}
              {st === 'Available' && `Available (${avail})`}
              {st === 'Booked' && `Booked (${booked})`}
              {st === 'Sold' && `Sold (${sold})`}
            </button>
          ))}
        </div>
        <span className="pm-compass">
          <Compass size={15} aria-hidden="true" /> N ↑ · Tap any plot
        </span>
      </div>

      <div className="pm-map-stage">
        <div className="pm-layout-board">
          <div className="pm-road-banner">
            <Navigation size={13} aria-hidden="true" />
            <span>{active.roadLabel}</span>
          </div>

          <div className="pm-plot-grid">
            {active.plots.slice(0, 12).map((plot) => {
              const dimmed = statusFilter !== 'All' && plot.status !== statusFilter;
              const isSelected = selectedPlot.id === plot.id;
              return (
                <button
                  key={plot.id}
                  type="button"
                  className="pm-plot-cell"
                  data-status={plot.status.toLowerCase()}
                  data-dim={dimmed}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedPlotId(plot.id)}
                  title={`${plot.code} · ${plot.dimensions} (${plot.status})`}
                >
                  <strong>{plot.code}</strong>
                  <span>{plot.areaSqFt} ft²</span>
                  <small>{plot.corner ? 'Corner' : plot.parkFacing ? 'Park' : plot.facing}</small>
                </button>
              );
            })}
          </div>

          <div className="pm-park-strip">
            <Trees size={15} aria-hidden="true" />
            <span>{active.amenityLabel}</span>
          </div>

          <div className="pm-plot-grid">
            {active.plots.slice(12).map((plot) => {
              const dimmed = statusFilter !== 'All' && plot.status !== statusFilter;
              const isSelected = selectedPlot.id === plot.id;
              return (
                <button
                  key={plot.id}
                  type="button"
                  className="pm-plot-cell"
                  data-status={plot.status.toLowerCase()}
                  data-dim={dimmed}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedPlotId(plot.id)}
                  title={`${plot.code} · ${plot.dimensions} (${plot.status})`}
                >
                  <strong>{plot.code}</strong>
                  <span>{plot.areaSqFt} ft²</span>
                  <small>{plot.corner ? 'Corner' : plot.parkFacing ? 'Park' : plot.facing}</small>
                </button>
              );
            })}
          </div>

          <p className="pm-board-note">{active.note}</p>
        </div>

        {/* Selected Plot Popup Card */}
        <aside className="pm-plot-inspector" aria-live="polite">
          <div className="pm-insp-head">
            <div>
              <span className="pm-insp-kicker">{active.name} · {selectedPlot.block}</span>
              <h3>Plot {selectedPlot.code}</h3>
            </div>
            <span className="pm-badge" data-status={selectedPlot.status.toLowerCase()}>
              {selectedPlot.status}
            </span>
          </div>

          <dl className="pm-insp-specs">
            <div><dt>Dimensions</dt><dd>{selectedPlot.dimensions}</dd></div>
            <div><dt>Area</dt><dd>{selectedPlot.areaSqFt.toLocaleString('en-IN')} sq ft ({katha} Katha)</dd></div>
            <div><dt>Facing</dt><dd>{selectedPlot.facing}</dd></div>
            <div>
              <dt>Position</dt>
              <dd>
                {[selectedPlot.corner && 'Corner', selectedPlot.parkFacing && 'Park Facing']
                  .filter(Boolean)
                  .join(' · ') || 'Standard Avenue'}
              </dd>
            </div>
          </dl>

          <div className="pm-insp-price">
            <span className="pm-insp-kicker">Instant Plot Price Estimate</span>
            <strong>{formatINR(allIn)}</strong>
            <small>{formatLakhs(allIn)} all-in estimate</small>
            <ul>
              <li><span>Base ({formatINR(selectedPlot.ratePerSqFt)}/sq ft)</span><b>{formatINR(baseCost)}</b></li>
              <li><span>PLC (Corner/Park 5%)</span><b>{formatINR(plcCost)}</b></li>
              <li><span>Est. Reg. &amp; Charges (6%)</span><b>{formatINR(charges)}</b></li>
            </ul>
          </div>

          <div className="pm-insp-actions">
            <button
              type="button"
              className="pm-btn-lime pm-full"
              disabled={selectedPlot.status === 'Sold'}
              onClick={() => onBookPlot(`${active.name} · Plot ${selectedPlot.code} (${selectedPlot.dimensions})`)}
            >
              {selectedPlot.status === 'Sold' ? 'Plot Sold Out' : 'Request This Plot'}
              {selectedPlot.status !== 'Sold' && <ArrowRight size={15} aria-hidden="true" />}
            </button>
            <div className="pm-insp-sub">
              <button
                type="button"
                className="pm-btn-ghost"
                aria-pressed={isSaved}
                onClick={() => onToggleWishlist(selectedPlot.id)}
              >
                <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
                {isSaved ? 'Saved' : 'Save Plot'}
              </button>
              <a
                href={whatsappUrl(`Hello DNS Homes, I am interested in ${active.name} Plot ${selectedPlot.code} (${selectedPlot.dimensions}, ${selectedPlot.areaSqFt} sq ft).`)}
                target="_blank"
                rel="noopener noreferrer"
                className="pm-btn-wa"
              >
                <MessageCircle size={15} aria-hidden="true" /> WhatsApp
              </a>
            </div>
          </div>
          <p className="pm-fine">Sample interactive plot data. Confirm live availability and exact pricing with DNS Homes.</p>
        </aside>
      </div>
    </div>
  );
}

export function MasterPlanViewer() {
  const [activeId, setActiveId] = useState<string>(masterPlanZones[0].id);
  const active = masterPlanZones.find((z) => z.id === activeId) ?? masterPlanZones[0];

  return (
    <div className="pm-master-grid">
      <div className="pm-master-canvas">
        <Image
          src={photos.aerial.src}
          alt="Harmony Heights aerial master plan"
          fill
          sizes="(max-width: 900px) 100vw, 62vw"
          className="object-cover"
        />
        <div className="pm-master-shade" />
        {masterPlanZones.map((zone, idx) => (
          <button
            key={zone.id}
            type="button"
            className="pm-hotspot"
            style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
            aria-pressed={zone.id === active.id}
            onClick={() => setActiveId(zone.id)}
            aria-label={`Inspect ${zone.label}`}
          >
            <span>0{idx + 1}</span>
            <b>{zone.label}</b>
          </button>
        ))}
      </div>

      <div className="pm-master-info">
        <span className="pm-insp-kicker">Harmony Heights · Master Plan</span>
        <h3>{active.label}</h3>
        <span className="pm-zone-kind">
          <Building2 size={14} aria-hidden="true" /> {active.kind}
        </span>
        <p>{active.summary}</p>
        <ul className="pm-spec-pills">
          {active.specs.map((spec) => <li key={spec}>{spec}</li>)}
        </ul>

        <div className="pm-zone-list">
          {masterPlanZones.map((zone, idx) => (
            <button
              key={zone.id}
              type="button"
              aria-pressed={zone.id === active.id}
              onClick={() => setActiveId(zone.id)}
            >
              <span>0{idx + 1}</span>
              <strong>{zone.label}</strong>
              <Ruler size={13} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const facilityCats: FacilityCategory[] = ['All', 'Transit', 'Healthcare', 'Education', 'Landmarks'];

export function LocationExplorer() {
  const [mapId, setMapId] = useState(mapLocations[0].id);
  const [cat, setCat] = useState<FacilityCategory>('All');
  const activeMap = mapLocations.find((m) => m.id === mapId) ?? mapLocations[0];
  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(activeMap.mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeMap.mapQuery)}`;

  const list = verifiedFacilities.filter((f) => (cat === 'All' ? true : f.category === cat));

  return (
    <div className="pm-loc-grid">
      <div className="pm-loc-map">
        <div className="pm-chip-tabs" role="tablist" aria-label="Select project on map">
          {mapLocations.map((loc) => (
            <button key={loc.id} type="button" role="tab" aria-selected={loc.id === activeMap.id} onClick={() => setMapId(loc.id)}>
              {loc.label}
            </button>
          ))}
        </div>
        <div className="pm-iframe-box">
          <iframe
            key={activeMap.id}
            title={`Google Map for ${activeMap.label}`}
            src={embedSrc}
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
        <div className="pm-loc-foot">
          <div>
            <strong>{activeMap.label}</strong>
            <span>{activeMap.address}</span>
          </div>
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="pm-btn-ghost">
            Directions <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="pm-facilities-panel">
        <div className="pm-fac-head">
          <span className="pm-insp-kicker">Verified Brochure Landmarks</span>
          <h3>Nearby Facilities Explorer</h3>
          <div className="pm-chip-tabs" role="group" aria-label="Filter facility category">
            {facilityCats.map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <ul className="pm-fac-list">
          {list.map((fac) => (
            <li key={`${fac.project}-${fac.name}`}>
              <MapPin size={15} aria-hidden="true" />
              <div>
                <strong>{fac.name}</strong>
                <span>{fac.project} · {fac.note}</span>
              </div>
              <small>{fac.distance}</small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SimplePlotModal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="pm-overlay" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="pm-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="pm-drawer-head">
          <h3>{title}</h3>
          <button type="button" className="round" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
