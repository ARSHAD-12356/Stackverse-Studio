'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Download,
  ExternalLink,
  GitCompareArrows,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
  Users,
  Video,
  X,
} from 'lucide-react';
import { company, mapLocations, phoneUrl, whatsappUrl } from '@/config/client';
import {
  formatINR,
  formatLakhs,
  type LeadRecord,
  type LeadStatus,
  type Listing,
  type PropertyStatus,
} from '@/config/clients/dns-inventory';

export function ListingDetailModal({
  listing,
  compared,
  onToggleCompare,
  onClose,
  onBookVisit,
  onAddLead,
}: {
  listing: Listing;
  compared: boolean;
  onToggleCompare: (id: string) => void;
  onClose: () => void;
  onBookVisit: (listing: Listing) => void;
  onAddLead: (lead: Omit<LeadRecord, 'id' | 'date'>) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState(`Interested in ${listing.title} (${listing.id}). Please share exact payment plan & availability.`);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="pr-modal"
      aria-label={`${listing.title} details`}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <button type="button" className="round popup-close" onClick={onClose} aria-label="Close">
        <X size={20} />
      </button>

      <div className="pr-modal-hero">
        <Image src={listing.image.src} alt={listing.image.alt} fill className="object-cover" />
        <span className="pr-status" data-status={listing.status.toLowerCase()}>
          {listing.status}
        </span>
      </div>

      <div className="pr-modal-body">
        <div className="pr-modal-head">
          <div>
            <span className="lux-label">{listing.project} · {listing.kind} · {listing.id}</span>
            <h2>{listing.title}</h2>
            <p className="pr-loc-line">
              <MapPin size={14} aria-hidden="true" /> {listing.location}
            </p>
          </div>
          <div className="pr-modal-price">
            <span>Indicative Price</span>
            <strong>{formatLakhs(listing.priceINR)}</strong>
            <small>{formatINR(listing.ratePerSqFt)} / sq ft</small>
          </div>
        </div>

        <p className="pr-modal-copy">{listing.description}</p>

        <dl className="pr-modal-specs">
          <div><dt>Area &amp; Dimensions</dt><dd>{listing.dimensions}</dd></div>
          <div><dt>Facing</dt><dd>{listing.facing}</dd></div>
          <div><dt>Availability</dt><dd>{listing.status}</dd></div>
          <div><dt>Highlights</dt><dd>{listing.highlights.join(' · ')}</dd></div>
        </dl>

        <div className="pr-modal-nearby">
          <h4>Nearby Connectivity</h4>
          <dl className="destinations">
            {listing.nearby.map(([place, dist]) => (
              <div key={place}><dt>{place}</dt><dd>{dist}</dd></div>
            ))}
          </dl>
        </div>

        <div className="pr-modal-actions">
          <button
            type="button"
            className="pr-btn-primary"
            onClick={() => {
              onClose();
              onBookVisit(listing);
            }}
          >
            <Calendar size={15} aria-hidden="true" /> Book Site Visit
          </button>
          <a href={listing.brochureUrl} download={listing.brochureName} className="pr-btn-outline">
            <Download size={15} aria-hidden="true" /> Brochure PDF
          </a>
          <button type="button" className="pr-btn-outline" onClick={() => onToggleCompare(listing.id)}>
            <GitCompareArrows size={15} aria-hidden="true" /> {compared ? 'In Compare' : 'Compare'}
          </button>
          <a
            href={whatsappUrl(`Hello DNS Homes, I am enquiring about ${listing.title} (${listing.id}) at ${listing.location}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="pr-btn-wa"
          >
            <MessageCircle size={15} aria-hidden="true" /> WhatsApp
          </a>
        </div>

        {/* Project-Specific Enquiry Form */}
        <div className="pr-inline-enquiry">
          <h4>Project-Specific Enquiry — {listing.title}</h4>
          {!sent ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!e.currentTarget.reportValidity()) return;
                onAddLead({
                  name,
                  phone,
                  project: `${listing.project} · ${listing.id}`,
                  source: 'Enquiry Form',
                  status: 'New',
                  note: msg,
                });
                setSent(true);
              }}
            >
              <div className="pr-enq-grid">
                <input
                  required
                  type="text"
                  minLength={2}
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input
                  required
                  type="tel"
                  pattern="[+]?(?:[0-9] *){7,15}"
                  placeholder="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <textarea rows={2} value={msg} onChange={(e) => setMsg(e.target.value)} />
              </div>
              <button type="submit" className="pr-btn-primary">
                <Send size={14} aria-hidden="true" /> Send Enquiry for {listing.id}
              </button>
              <small className="pr-note">Demo only: enquiry is added live to the Customer Enquiry Preview below.</small>
            </form>
          ) : (
            <div className="pr-sent-box" role="status">
              <Check size={18} aria-hidden="true" />
              <span>Enquiry logged for <strong>{listing.id}</strong> (visible in the Enquiries dashboard preview below).</span>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

export function CompareModal({
  items,
  onRemove,
  onClose,
}: {
  items: Listing[];
  onRemove: (id: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  const rows: { label: string; render: (l: Listing) => string }[] = [
    { label: 'Project', render: (l) => l.project },
    { label: 'Type', render: (l) => l.kind },
    { label: 'Location', render: (l) => l.locationGroup },
    { label: 'Status', render: (l) => l.status },
    { label: 'Area (sq ft)', render: (l) => `${l.areaSqFt.toLocaleString('en-IN')} sq ft` },
    { label: 'Dimensions', render: (l) => l.dimensions },
    { label: 'Rate / sq ft', render: (l) => formatINR(l.ratePerSqFt) },
    { label: 'Indicative Price', render: (l) => `${formatLakhs(l.priceINR)} (${formatINR(l.priceINR)})` },
    { label: 'Facing', render: (l) => l.facing },
    { label: 'Key Features', render: (l) => l.highlights.join(', ') },
    { label: 'Top Landmark', render: (l) => `${l.nearby[0]?.[0] ?? '—'} (${l.nearby[0]?.[1] ?? ''})` },
  ];

  return (
    <dialog
      ref={ref}
      className="pr-modal pr-compare-modal"
      aria-label="Compare selected properties"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <button type="button" className="round popup-close" onClick={onClose} aria-label="Close">
        <X size={20} />
      </button>
      <div className="pr-modal-body">
        <span className="lux-label">Side-by-Side Comparison</span>
        <h2>Compare Properties ({items.length})</h2>
        <div className="pr-table-scroll">
          <table className="pr-compare-table">
            <thead>
              <tr>
                <th>Specification</th>
                {items.map((l) => (
                  <th key={l.id}>
                    <div className="pr-cmp-head">
                      <strong>{l.title}</strong>
                      <button type="button" onClick={() => onRemove(l.id)} aria-label={`Remove ${l.title}`}>
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th>{row.label}</th>
                  {items.map((l) => (
                    <td key={l.id}>{row.render(l)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="pr-note">Prices are indicative frontend sample figures. Confirm final availability and terms with DNS Homes.</p>
      </div>
    </dialog>
  );
}

const timeSlots = [
  '10:00 AM – 11:30 AM',
  '11:30 AM – 01:00 PM',
  '02:00 PM – 03:30 PM',
  '03:30 PM – 05:00 PM',
  '05:00 PM – 06:30 PM',
];

function getNextDays(count: number) {
  const days: { iso: string; day: string; num: string; month: string }[] = [];
  const today = new Date();
  for (let i = 1; i <= count; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const pad = (n: number) => String(n).padStart(2, '0');
    days.push({
      iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      num: pad(d.getDate()),
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
    });
  }
  return days;
}

export function AdvancedBookingSection({
  listings,
  preselectedTitle,
  onAddLead,
}: {
  listings: Listing[];
  preselectedTitle: string;
  onAddLead: (lead: Omit<LeadRecord, 'id' | 'date'>) => void;
}) {
  const [days, setDays] = useState<ReturnType<typeof getNextDays>>([]);
  const [selectedListing, setSelectedListing] = useState(preselectedTitle || listings[0].title);
  const [visitMode, setVisitMode] = useState<'In-Person' | 'Video Tour'>('In-Person');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(timeSlots[0]);
  const [visitors, setVisitors] = useState('2');
  const [pickup, setPickup] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bookingRef, setBookingRef] = useState('');

  useEffect(() => {
    const next = getNextDays(6);
    setDays(next);
    setSelectedDate(next[0].iso);
  }, []);

  useEffect(() => {
    if (preselectedTitle) {
      setSelectedListing(preselectedTitle);
      setBookingRef('');
    }
  }, [preselectedTitle]);

  const formattedDate = selectedDate
    ? new Date(selectedDate + 'T12:00').toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  // Also keep a quick Project Enquiry form side-by-side
  const [enqProject, setEnqProject] = useState(listings[0].project);
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqMsg, setEnqMsg] = useState('');
  const [enqDone, setEnqDone] = useState(false);

  return (
    <div className="pr-booking-layout">
      <div className="pr-booking-card" id="visit">
        <div className="pr-card-heading">
          <span className="lux-label">Advanced Scheduling</span>
          <h3>Book a Site Visit</h3>
          <p>Select property, visit format, preferred date, and time slot.</p>
        </div>

        {!bookingRef ? (
          <form
            className="pr-booking-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!e.currentTarget.reportValidity()) return;
              const refId = `SV-${Math.floor(1000 + Math.random() * 9000)}`;
              setBookingRef(refId);
              onAddLead({
                name,
                phone,
                project: selectedListing,
                source: 'Site Visit',
                slot: selectedSlot,
                mode: visitMode,
                status: 'Site Visit',
                note: `${visitors} visitor(s)${pickup ? ' · Pickup requested' : ''} · ${formattedDate}`,
              });
            }}
          >
            <div className="pr-mode-toggle" role="group" aria-label="Visit mode">
              <button type="button" aria-pressed={visitMode === 'In-Person'} onClick={() => setVisitMode('In-Person')}>
                <MapPin size={15} aria-hidden="true" /> In-Person Visit
              </button>
              <button type="button" aria-pressed={visitMode === 'Video Tour'} onClick={() => setVisitMode('Video Tour')}>
                <Video size={15} aria-hidden="true" /> Live Video Tour
              </button>
            </div>

            <div className="pr-form-2">
              <label className="pr-field">
                <span>Property / Unit</span>
                <select value={selectedListing} onChange={(e) => setSelectedListing(e.target.value)}>
                  {listings.map((l) => (
                    <option key={l.id} value={l.title}>
                      {l.title} ({l.status})
                    </option>
                  ))}
                </select>
              </label>

              <label className="pr-field">
                <span>Visitors</span>
                <select value={visitors} onChange={(e) => setVisitors(e.target.value)}>
                  <option value="1">1 visitor</option>
                  <option value="2">2 visitors</option>
                  <option value="3-4">3–4 family members</option>
                  <option value="5+">5+ visitors</option>
                </select>
              </label>
            </div>

            <div className="pr-field">
              <span>Select Date</span>
              <div className="pr-date-strip" role="group" aria-label="Quick date selection">
                {days.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    aria-pressed={selectedDate === d.iso}
                    onClick={() => setSelectedDate(d.iso)}
                  >
                    <small>{d.day}</small>
                    <strong>{d.num}</strong>
                    <span>{d.month}</span>
                  </button>
                ))}
              </div>
              <input
                type="date"
                aria-label="Preferred date"
                required
                value={selectedDate}
                min={days[0]?.iso}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="pr-date-input"
              />
            </div>

            <div className="pr-field">
              <span>Select Time Slot</span>
              <div className="pr-slot-grid" role="group" aria-label="Time slot selection">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={selectedSlot === slot}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    <Clock size={13} aria-hidden="true" /> {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="pr-form-2">
              <label className="pr-field">
                <span>Full name</span>
                <input
                  required
                  type="text"
                  minLength={2}
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label className="pr-field">
                <span>Phone number</span>
                <input
                  required
                  type="tel"
                  pattern="[+]?(?:[0-9] *){7,15}"
                  placeholder="+91 00000 00000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
            </div>

            {visitMode === 'In-Person' && (
              <label className="pr-check-line">
                <input type="checkbox" checked={pickup} onChange={(e) => setPickup(e.target.checked)} />
                <span>Request complimentary cab pickup from Bailey Road office / nearby station (subject to confirmation)</span>
              </label>
            )}

            <button type="submit" className="pr-btn-primary pr-full">
              Confirm Site Visit Preview <ArrowRight size={16} aria-hidden="true" />
            </button>
            <p className="pr-note">Demo booking: preview updates live in the Customer Enquiry Management Preview below.</p>
          </form>
        ) : (
          <div className="pr-booking-done" role="status">
            <span className="pr-done-icon"><Check size={24} aria-hidden="true" /></span>
            <span className="lux-label">Booking Ref · {bookingRef}</span>
            <h4>Site Visit Preview Confirmed</h4>
            <p>
              <strong>{selectedListing}</strong><br />
              {visitMode} · {formattedDate} · {selectedSlot}
            </p>
            <p className="pr-note">Nothing has been sent externally. Added live to the Enquiry Management Preview below.</p>
            <div className="pr-done-btns">
              <a
                href={whatsappUrl(`Hello DNS Homes, confirming my ${visitMode} preview (Ref: ${bookingRef}) for ${selectedListing} on ${formattedDate} (${selectedSlot}).`)}
                target="_blank"
                rel="noopener noreferrer"
                className="pr-btn-wa"
              >
                <MessageCircle size={15} aria-hidden="true" /> Send on WhatsApp
              </a>
              <button type="button" className="pr-btn-outline" onClick={() => setBookingRef('')}>
                Modify Booking
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="pr-booking-card" id="contact">
        <div className="pr-card-heading">
          <span className="lux-label">Project Enquiry</span>
          <h3>Direct Sales Desk</h3>
          <p>Request pricing sheets, plot maps, or financing guidance for a specific project.</p>
        </div>

        {!enqDone ? (
          <form
            className="pr-booking-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!e.currentTarget.reportValidity()) return;
              onAddLead({
                name: enqName,
                phone: enqPhone,
                project: enqProject,
                source: 'Enquiry Form',
                status: 'New',
                note: enqMsg || 'Requested current price list and availability.',
              });
              setEnqDone(true);
            }}
          >
            <label className="pr-field">
              <span>Select Project</span>
              <select value={enqProject} onChange={(e) => setEnqProject(e.target.value)}>
                <option>Harmony Heights (Apartments)</option>
                <option>Ahana Estate (Plots)</option>
                <option>Ekma City (Plots)</option>
                <option>Mountain Bliss (Plots)</option>
              </select>
            </label>
            <label className="pr-field">
              <span>Full name</span>
              <input required type="text" minLength={2} placeholder="Your name" value={enqName} onChange={(e) => setEnqName(e.target.value)} />
            </label>
            <label className="pr-field">
              <span>Phone number</span>
              <input required type="tel" pattern="[+]?(?:[0-9] *){7,15}" placeholder="+91 00000 00000" value={enqPhone} onChange={(e) => setEnqPhone(e.target.value)} />
            </label>
            <label className="pr-field">
              <span>Your message</span>
              <textarea rows={4} placeholder="Specify budget, preferred unit/plot size, or questions..." value={enqMsg} onChange={(e) => setEnqMsg(e.target.value)} />
            </label>
            <button type="submit" className="pr-btn-primary pr-full">
              <Send size={15} aria-hidden="true" /> Submit Enquiry
            </button>
            <div className="pr-desk-links">
              <a href={phoneUrl()} className="pr-btn-outline">
                <Phone size={15} aria-hidden="true" /> {company.phone}
              </a>
              <a
                href={whatsappUrl(`Hello DNS Homes, I have an enquiry about ${enqProject}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="pr-btn-wa"
              >
                <MessageCircle size={15} aria-hidden="true" /> WhatsApp
              </a>
            </div>
            <p className="pr-note">Office hours: {company.hours}. Submissions stay inside this demo page.</p>
          </form>
        ) : (
          <div className="pr-booking-done" role="status">
            <span className="pr-done-icon"><Check size={24} aria-hidden="true" /></span>
            <h4>Enquiry Received (Demo)</h4>
            <p>Thank you, <strong>{enqName}</strong>. Your enquiry for <strong>{enqProject}</strong> is now visible in the Customer Enquiries Dashboard Preview below.</p>
            <button type="button" className="pr-btn-outline" onClick={() => setEnqDone(false)}>
              Send Another Enquiry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminDashboardPreview({
  listings,
  leads,
  onUpdateStatus,
  onUpdateLeadStatus,
}: {
  listings: Listing[];
  leads: LeadRecord[];
  onUpdateStatus: (id: string, status: PropertyStatus) => void;
  onUpdateLeadStatus: (id: string, status: LeadStatus) => void;
}) {
  const [tab, setTab] = useState<'inventory' | 'enquiries'>('inventory');
  const [leadFilter, setLeadFilter] = useState<'All' | LeadStatus>('All');

  const available = listings.filter((l) => l.status === 'Available').length;
  const booked = listings.filter((l) => l.status === 'Booked').length;
  const sold = listings.filter((l) => l.status === 'Sold').length;
  const newLeads = leads.filter((l) => l.status === 'New').length;
  const visits = leads.filter((l) => l.status === 'Site Visit').length;
  const portfolioVal = listings.reduce((sum, l) => sum + l.priceINR, 0);

  const visibleLeads = leadFilter === 'All' ? leads : leads.filter((l) => l.status === leadFilter);

  return (
    <div className="pr-admin-shell">
      <div className="pr-admin-topbar">
        <div className="pr-admin-brand">
          <LayoutDashboard size={18} aria-hidden="true" />
          <div>
            <strong>DNS Homes · Admin &amp; CRM Preview</strong>
            <span>Interactive frontend preview — changes sync live with the page above.</span>
          </div>
        </div>
        <div className="pr-admin-tabs" role="tablist" aria-label="Admin dashboard view">
          <button type="button" role="tab" aria-selected={tab === 'inventory'} onClick={() => setTab('inventory')}>
            <LayoutDashboard size={15} aria-hidden="true" /> Property Inventory ({listings.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'enquiries'} onClick={() => setTab('enquiries')}>
            <Users size={15} aria-hidden="true" /> Customer Enquiries ({leads.length})
          </button>
        </div>
      </div>

      <div className="pr-kpi-strip">
        <div><span>Total Listings</span><strong>{listings.length}</strong></div>
        <div><span>Available Units</span><strong className="pr-kpi-avail">{available}</strong></div>
        <div><span>Booked / Sold</span><strong>{booked} / {sold}</strong></div>
        <div><span>Active Enquiries</span><strong>{leads.length} <small>({newLeads} new · {visits} visits)</small></strong></div>
        <div><span>Sample Portfolio</span><strong>{formatLakhs(portfolioVal)}</strong></div>
      </div>

      {tab === 'inventory' ? (
        <div className="pr-table-scroll">
          <table className="pr-admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Property / Unit</th>
                <th>Location</th>
                <th>Size</th>
                <th>Rate / sq ft</th>
                <th>Price (Est.)</th>
                <th>Live Status Control</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l.id}>
                  <td className="pr-mono">{l.id}</td>
                  <td><strong>{l.title}</strong><small>{l.project} · {l.kind}</small></td>
                  <td>{l.locationGroup}</td>
                  <td className="pr-mono">{l.areaSqFt.toLocaleString('en-IN')} sq ft</td>
                  <td className="pr-mono">{formatINR(l.ratePerSqFt)}</td>
                  <td className="pr-mono"><strong>{formatLakhs(l.priceINR)}</strong></td>
                  <td>
                    <select
                      aria-label={`Change status for ${l.title}`}
                      className="pr-status-select"
                      data-status={l.status.toLowerCase()}
                      value={l.status}
                      onChange={(e) => onUpdateStatus(l.id, e.target.value as PropertyStatus)}
                    >
                      <option value="Available">Available</option>
                      <option value="Booked">Booked</option>
                      <option value="Sold">Sold</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="pr-leads-wrap">
          <div className="pr-lead-filters">
            {(['All', 'New', 'Contacted', 'Site Visit', 'Closed'] as const).map((s) => (
              <button
                key={s}
                type="button"
                className="pr-mini-chip"
                aria-pressed={leadFilter === s}
                onClick={() => setLeadFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="pr-table-scroll">
            <table className="pr-admin-table">
              <thead>
                <tr>
                  <th>Lead ID</th>
                  <th>Customer</th>
                  <th>Project / Unit</th>
                  <th>Source</th>
                  <th>Date / Slot</th>
                  <th>Notes</th>
                  <th>Pipeline Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleLeads.map((lead) => (
                  <tr key={lead.id}>
                    <td className="pr-mono">{lead.id}</td>
                    <td><strong>{lead.name}</strong><small>{lead.phone}</small></td>
                    <td>{lead.project}</td>
                    <td><span className="pr-source-tag">{lead.source}</span></td>
                    <td>{lead.date}{lead.slot ? <small>{lead.slot}</small> : null}</td>
                    <td className="pr-lead-note">{lead.note}</td>
                    <td>
                      <select
                        aria-label={`Change lead status for ${lead.name}`}
                        className="pr-status-select"
                        data-status={lead.status.toLowerCase().replace(/\s+/g, '-')}
                        value={lead.status}
                        onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Site Visit">Site Visit</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProfessionalMap() {
  const [selectedId, setSelectedId] = useState(mapLocations[0].id);
  const active = mapLocations.find((m) => m.id === selectedId) ?? mapLocations[0];
  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(active.mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(active.mapQuery)}`;

  return (
    <div className="pr-map-grid">
      <div className="pr-map-side">
        <div className="pr-map-tabs" role="tablist" aria-label="Choose project map">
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
        <div className="pr-map-frame">
          <iframe
            key={active.id}
            title={`Google Map showing ${active.label}`}
            src={embedSrc}
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>

      <div className="pr-map-info">
        <span className="lux-label">{active.subtitle}</span>
        <h3>{active.label}</h3>
        <p>{active.address}</p>
        {active.coordinates && <span className="pr-coords">GPS: {active.coordinates}</span>}

        <dl className="destinations pr-dest">
          {active.nearby.map(([place, dist]) => (
            <div key={place}><dt>{place}</dt><dd>{dist}</dd></div>
          ))}
        </dl>

        <div className="pr-map-actions">
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="pr-btn-primary">
            <Navigation size={15} aria-hidden="true" /> Open Google Maps <ExternalLink size={13} aria-hidden="true" />
          </a>
          <a
            href={whatsappUrl(`Hello DNS Homes, please share the exact location pin for ${active.label}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="pr-btn-wa"
          >
            <MessageCircle size={15} aria-hidden="true" /> Get Pin
          </a>
        </div>
        <p className="pr-note">Indicative journey times from official project brochures.</p>
      </div>
    </div>
  );
}
