'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Heart,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Phone,
  Trash2,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import { company, phoneUrl, whatsappUrl } from '@/config/client';
import { formatINR, formatLakhs, type Listing, type PropertyStatus } from '@/config/clients/dns-inventory';
import {
  analyticsByProject,
  analyticsMonthly,
  type CrmFollowUp,
  type TownshipLayout,
} from '@/config/clients/dns-premium';

const slots = [
  '10:00 AM – 11:30 AM',
  '11:30 AM – 01:00 PM',
  '02:00 PM – 03:30 PM',
  '03:30 PM – 05:00 PM',
  '05:00 PM – 06:30 PM',
];

function upcomingDays(n: number) {
  const out: { iso: string; day: string; num: string; mon: string }[] = [];
  const now = new Date();
  for (let i = 1; i <= n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const pad = (x: number) => String(x).padStart(2, '0');
    out.push({
      iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      num: pad(d.getDate()),
      mon: d.toLocaleDateString('en-IN', { month: 'short' }),
    });
  }
  return out;
}

export function PremiumBooking({
  preselected,
  listings,
  onAddFollowUp,
  onAddCustomerBooking,
}: {
  preselected: string;
  listings: Listing[];
  onAddFollowUp: (item: Omit<CrmFollowUp, 'id'>) => void;
  onAddCustomerBooking: (entry: { ref: string; item: string; date: string; slot: string; mode: string }) => void;
}) {
  const [days, setDays] = useState<ReturnType<typeof upcomingDays>>([]);
  const [target, setTarget] = useState(preselected || listings[0].title);
  const [mode, setMode] = useState<'In-Person' | 'Virtual Tour'>('In-Person');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState(slots[0]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [budget, setBudget] = useState('₹15 L – ₹30 L');
  const [note, setNote] = useState('');
  const [refId, setRefId] = useState('');

  useEffect(() => {
    const next = upcomingDays(6);
    setDays(next);
    setDate(next[0].iso);
  }, []);

  useEffect(() => {
    if (preselected) {
      setTarget(preselected);
      setRefId('');
    }
  }, [preselected]);

  const niceDate = date
    ? new Date(date + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  return (
    <div className="pm-book-shell" id="visit">
      <div className="pm-book-intro">
        <span className="m-kicker">Booking Request &amp; Advisor Desk</span>
        <h2>Reserve a visit <em>or virtual tour.</em></h2>
        <p>
          Select any plot or apartment, choose a convenient date &amp; time slot, and preview how the request flows directly into the Customer Portal and Follow-Up CRM below.
        </p>
        <div className="pm-book-direct">
          <a href={phoneUrl()} className="pm-btn-ghost"><Phone size={15} /> {company.phone}</a>
          <a
            href={whatsappUrl('Hello DNS Homes, I would like to request a guided property booking consultation.')}
            target="_blank"
            rel="noopener noreferrer"
            className="pm-btn-wa"
          >
            <MessageCircle size={15} /> WhatsApp Desk
          </a>
        </div>
      </div>

      <div className="pm-book-card">
        {!refId ? (
          <form
            className="pm-book-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!e.currentTarget.reportValidity()) return;
              const code = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
              setRefId(code);
              onAddCustomerBooking({ ref: code, item: target, date: niceDate, slot, mode });
              onAddFollowUp({
                name,
                phone,
                project: target,
                source: target.includes('Plot') ? 'Plot Map' : 'Site Visit',
                stage: 'Site Visit',
                nextFollowUp: niceDate,
                note: `${mode} · ${slot} · Budget: ${budget}${note ? ' · ' + note : ''}`,
              });
            }}
          >
            <div className="pm-mode-row" role="group" aria-label="Tour mode">
              <button type="button" aria-pressed={mode === 'In-Person'} onClick={() => setMode('In-Person')}>
                <MapPin size={15} /> In-Person Visit
              </button>
              <button type="button" aria-pressed={mode === 'Virtual Tour'} onClick={() => setMode('Virtual Tour')}>
                <Video size={15} /> Live Virtual Tour
              </button>
            </div>

            <div className="pm-form-2">
              <label>
                <span>Selected Property / Plot</span>
                <input
                  type="text"
                  required
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  list="pm-listing-options"
                />
                <datalist id="pm-listing-options">
                  {listings.map((l) => <option key={l.id} value={l.title} />)}
                </datalist>
              </label>
              <label>
                <span>Target Budget</span>
                <select value={budget} onChange={(e) => setBudget(e.target.value)}>
                  <option>Under ₹15 L</option>
                  <option>₹15 L – ₹30 L</option>
                  <option>₹30 L – ₹50 L</option>
                  <option>₹50 L+</option>
                </select>
              </label>
            </div>

            <div className="pm-date-row" role="group" aria-label="Choose date">
              {days.map((d) => (
                <button key={d.iso} type="button" aria-pressed={date === d.iso} onClick={() => setDate(d.iso)}>
                  <small>{d.day}</small>
                  <strong>{d.num}</strong>
                  <span>{d.mon}</span>
                </button>
              ))}
            </div>

            <div className="pm-slot-row" role="group" aria-label="Choose time slot">
              {slots.map((s) => (
                <button key={s} type="button" aria-pressed={slot === s} onClick={() => setSlot(s)}>
                  <Clock size={12} /> {s}
                </button>
              ))}
            </div>

            <div className="pm-form-2">
              <label>
                <span>Full name</span>
                <input required type="text" minLength={2} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                <span>Phone number</span>
                <input required type="tel" pattern="[+]?(?:[0-9] *){7,15}" placeholder="+91 00000 00000" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </label>
            </div>

            <label>
              <span>Preferences / Notes (optional)</span>
              <input type="text" placeholder="Corner plot, East facing, loan guidance..." value={note} onChange={(e) => setNote(e.target.value)} />
            </label>

            <button type="submit" className="pm-btn-lime pm-full">
              Submit Booking Request Preview <ArrowRight size={16} />
            </button>
            <p className="pm-fine">Demo only — no booking is sent externally. Added live to Customer Dashboard &amp; Follow-Up CRM below.</p>
          </form>
        ) : (
          <div className="pm-book-done" role="status">
            <span className="pm-done-badge"><Check size={22} /></span>
            <span className="pm-insp-kicker">Reference · {refId}</span>
            <h3>Booking Request Preview Ready</h3>
            <p>
              <strong>{target}</strong><br />
              {mode} · {niceDate} · {slot}
            </p>
            <div className="pm-done-actions">
              <a
                href={whatsappUrl(`Hello DNS Homes, booking request preview ${refId} for ${target} (${mode} on ${niceDate}, ${slot}).`)}
                target="_blank"
                rel="noopener noreferrer"
                className="pm-btn-wa"
              >
                <MessageCircle size={15} /> Share on WhatsApp
              </a>
              <button type="button" className="pm-btn-ghost" onClick={() => setRefId('')}>
                Edit Request
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ExecutiveDashboards({
  listings,
  townships,
  wishlist,
  followUps,
  customerBookings,
  onUpdateListingStatus,
  onUpdatePlotStatus,
  onUpdateFollowUpStage,
  onUpdateFollowUpDate,
  onRemoveWishlist,
}: {
  listings: Listing[];
  townships: TownshipLayout[];
  wishlist: string[];
  followUps: CrmFollowUp[];
  customerBookings: { ref: string; item: string; date: string; slot: string; mode: string }[];
  onUpdateListingStatus: (id: string, status: PropertyStatus) => void;
  onUpdatePlotStatus: (townshipId: TownshipLayout['id'], plotId: string, status: PropertyStatus) => void;
  onUpdateFollowUpStage: (id: string, stage: CrmFollowUp['stage']) => void;
  onUpdateFollowUpDate: (id: string, date: string) => void;
  onRemoveWishlist: (id: string) => void;
}) {
  const [tab, setTab] = useState<'analytics' | 'crm' | 'inventory' | 'customer'>('analytics');
  const [invScope, setInvScope] = useState<'listings' | 'plots'>('plots');
  const [plotTown, setPlotTown] = useState<TownshipLayout['id']>('ahana');
  const [stageFilter, setStageFilter] = useState<'All' | CrmFollowUp['stage']>('All');

  const filteredFollowUps = stageFilter === 'All' ? followUps : followUps.filter((f) => f.stage === stageFilter);

  const allPlots = townships.flatMap((t) => t.plots);
  const availPlots = allPlots.filter((p) => p.status === 'Available').length;
  const bookedPlots = allPlots.filter((p) => p.status === 'Booked').length;
  const soldPlots = allPlots.filter((p) => p.status === 'Sold').length;
  const maxBar = Math.max(...analyticsMonthly.map((m) => m.enquiries));

  const savedItems = [
    ...listings.filter((l) => wishlist.includes(l.id)).map((l) => ({
      id: l.id,
      title: l.title,
      sub: `${l.project} · ${formatLakhs(l.priceINR)}`,
      status: l.status,
      img: l.image.src,
    })),
    ...allPlots.filter((p) => wishlist.includes(p.id)).map((p) => {
      const town = townships.find((t) => t.id === p.townshipId)!;
      return {
        id: p.id,
        title: `${town.name} · Plot ${p.code}`,
        sub: `${p.dimensions} · ${formatINR(p.areaSqFt * p.ratePerSqFt)}`,
        status: p.status,
        img: town.id === 'ahana' ? '/media/ahana.webp' : town.id === 'ekma' ? '/media/ekma.webp' : '/media/mountain.webp',
      };
    }),
  ];

  const activeTown = townships.find((t) => t.id === plotTown) ?? townships[0];

  return (
    <div className="pm-dash-shell">
      <div className="pm-dash-head">
        <div>
          <strong>DNS Homes · Smart Business Suite</strong>
          <span>Simulated interactive dashboards — state syncs live with the plot map, wishlist &amp; booking forms.</span>
        </div>
        <div className="pm-dash-tabs" role="tablist" aria-label="Dashboard suite views">
          <button type="button" role="tab" aria-selected={tab === 'analytics'} onClick={() => setTab('analytics')}>
            <BarChart3 size={15} /> Sales Analytics
          </button>
          <button type="button" role="tab" aria-selected={tab === 'crm'} onClick={() => setTab('crm')}>
            <Users size={15} /> Lead CRM &amp; Follow-Ups ({followUps.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'inventory'} onClick={() => setTab('inventory')}>
            <LayoutGrid size={15} /> Inventory Manager
          </button>
          <button type="button" role="tab" aria-selected={tab === 'customer'} onClick={() => setTab('customer')}>
            <UserCheck size={15} /> Customer Portal ({wishlist.length})
          </button>
        </div>
      </div>

      {/* TAB 1: SALES ANALYTICS */}
      {tab === 'analytics' && (
        <div className="pm-dash-pane">
          <div className="pm-kpi-grid">
            <div><span>Total Sample Enquiries</span><strong>281</strong><small>6-month illustrative trend</small></div>
            <div><span>Scheduled Site Visits</span><strong>128</strong><small>45.5% enquiry-to-visit rate</small></div>
            <div><span>Plots Available</span><strong className="pm-lime-txt">{availPlots} / {allPlots.length}</strong><small>Live from plot map</small></div>
            <div><span>Active CRM Follow-Ups</span><strong>{followUps.filter((f) => f.stage !== 'Closed').length}</strong><small>Synced with form submissions</small></div>
          </div>

          <div className="pm-charts-grid">
            <div className="pm-chart-card">
              <h4>Monthly Enquiries vs Site Visits</h4>
              <p className="pm-fine">Illustrative sample series</p>
              <div className="pm-bars">
                {analyticsMonthly.map((m) => (
                  <div key={m.month} className="pm-bar-col">
                    <div className="pm-bar-pair">
                      <span className="pm-bar-enq" style={{ height: `${(m.enquiries / maxBar) * 100}%` }} title={`${m.enquiries} enquiries`} />
                      <span className="pm-bar-vis" style={{ height: `${(m.visits / maxBar) * 100}%` }} title={`${m.visits} visits`} />
                    </div>
                    <small>{m.month}</small>
                  </div>
                ))}
              </div>
              <div className="pm-bar-legend">
                <span><i className="pm-bar-enq" /> Enquiries</span>
                <span><i className="pm-bar-vis" /> Site Visits</span>
              </div>
            </div>

            <div className="pm-chart-card">
              <h4>Enquiry Share by Project</h4>
              <p className="pm-fine">Live plot breakdown below updates with map edits</p>
              <ul className="pm-proj-bars">
                {analyticsByProject.map((item) => (
                  <li key={item.project}>
                    <div><strong>{item.project}</strong><span>{item.share}% ({item.leads})</span></div>
                    <span className="pm-track"><i style={{ width: `${item.share}%` }} /></span>
                  </li>
                ))}
              </ul>

              <div className="pm-inv-split">
                <h5>Plot Map Status Breakdown (Live)</h5>
                <div className="pm-split-bar">
                  <i style={{ width: `${(availPlots / allPlots.length) * 100}%` }} className="pm-b1" />
                  <i style={{ width: `${(bookedPlots / allPlots.length) * 100}%` }} className="pm-b2" />
                  <i style={{ width: `${(soldPlots / allPlots.length) * 100}%` }} className="pm-b3" />
                </div>
                <div className="pm-bar-legend">
                  <span><i className="pm-b1" /> Available ({availPlots})</span>
                  <span><i className="pm-b2" /> Booked ({bookedPlots})</span>
                  <span><i className="pm-b3" /> Sold ({soldPlots})</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LEAD CRM & FOLLOW-UPS */}
      {tab === 'crm' && (
        <div className="pm-dash-pane">
          <div className="pm-chip-tabs pm-crm-filters" role="group" aria-label="Filter leads by stage">
            {(['All', 'New', 'Contacted', 'Site Visit', 'Negotiation', 'Closed'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={stageFilter === s} onClick={() => setStageFilter(s)}>
                {s}
              </button>
            ))}
          </div>
          <div className="pm-table-scroll">
            <table className="pm-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Interested In</th>
                  <th>Source</th>
                  <th>Next Follow-Up</th>
                  <th>Notes</th>
                  <th>Stage</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredFollowUps.map((f) => (
                  <tr key={f.id}>
                    <td className="pm-mono">{f.id}</td>
                    <td><strong>{f.name}</strong><small>{f.phone}</small></td>
                    <td>{f.project}</td>
                    <td><span className="pm-src-pill">{f.source}</span></td>
                    <td>
                      <input
                        type="text"
                        aria-label={`Next follow-up date for ${f.name}`}
                        className="pm-inline-date"
                        value={f.nextFollowUp}
                        onChange={(e) => onUpdateFollowUpDate(f.id, e.target.value)}
                      />
                    </td>
                    <td className="pm-note-cell">{f.note}</td>
                    <td>
                      <select
                        aria-label={`Stage for ${f.name}`}
                        className="pm-stage-sel"
                        data-stage={f.stage.toLowerCase().replace(/\s+/g, '-')}
                        value={f.stage}
                        onChange={(e) => onUpdateFollowUpStage(f.id, e.target.value as CrmFollowUp['stage'])}
                      >
                        <option>New</option>
                        <option>Contacted</option>
                        <option>Site Visit</option>
                        <option>Negotiation</option>
                        <option>Closed</option>
                      </select>
                    </td>
                    <td>
                      <a
                        href={whatsappUrl(`Hello ${f.name}, following up from DNS Homes regarding ${f.project}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pm-wa-mini"
                        aria-label={`Message ${f.name} on WhatsApp`}
                      >
                        <MessageCircle size={14} />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: UNIFIED INVENTORY MANAGER */}
      {tab === 'inventory' && (
        <div className="pm-dash-pane">
          <div className="pm-inv-controls">
            <div className="pm-chip-tabs">
              <button type="button" aria-pressed={invScope === 'plots'} onClick={() => setInvScope('plots')}>
                Plot Map Units ({allPlots.length})
              </button>
              <button type="button" aria-pressed={invScope === 'listings'} onClick={() => setInvScope('listings')}>
                Featured Listings ({listings.length})
              </button>
            </div>
            {invScope === 'plots' && (
              <div className="pm-chip-tabs">
                {townships.map((t) => (
                  <button key={t.id} type="button" aria-pressed={plotTown === t.id} onClick={() => setPlotTown(t.id)}>
                    {t.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pm-table-scroll">
            {invScope === 'plots' ? (
              <table className="pm-table">
                <thead>
                  <tr><th>Plot</th><th>Block</th><th>Dimensions</th><th>Area</th><th>Facing</th><th>Rate/ft²</th><th>Live Status</th></tr>
                </thead>
                <tbody>
                  {activeTown.plots.slice(0, 12).map((p) => (
                    <tr key={p.id}>
                      <td className="pm-mono"><strong>{p.code}</strong></td>
                      <td>{p.block}</td>
                      <td>{p.dimensions}</td>
                      <td className="pm-mono">{p.areaSqFt} ft²</td>
                      <td>{p.facing}</td>
                      <td className="pm-mono">{formatINR(p.ratePerSqFt)}</td>
                      <td>
                        <select
                          className="pm-stage-sel"
                          data-stage={p.status.toLowerCase()}
                          value={p.status}
                          aria-label={`Set status for ${activeTown.name} ${p.code}`}
                          onChange={(e) => onUpdatePlotStatus(activeTown.id, p.id, e.target.value as PropertyStatus)}
                        >
                          <option>Available</option>
                          <option>Booked</option>
                          <option>Sold</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="pm-table">
                <thead>
                  <tr><th>ID</th><th>Title</th><th>Location</th><th>Size</th><th>Est. Price</th><th>Live Status</th></tr>
                </thead>
                <tbody>
                  {listings.map((l) => (
                    <tr key={l.id}>
                      <td className="pm-mono">{l.id}</td>
                      <td><strong>{l.title}</strong></td>
                      <td>{l.locationGroup}</td>
                      <td className="pm-mono">{l.areaSqFt.toLocaleString('en-IN')} ft²</td>
                      <td className="pm-mono">{formatLakhs(l.priceINR)}</td>
                      <td>
                        <select
                          className="pm-stage-sel"
                          data-stage={l.status.toLowerCase()}
                          value={l.status}
                          aria-label={`Set status for ${l.title}`}
                          onChange={(e) => onUpdateListingStatus(l.id, e.target.value as PropertyStatus)}
                        >
                          <option>Available</option>
                          <option>Booked</option>
                          <option>Sold</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOMER PORTAL */}
      {tab === 'customer' && (
        <div className="pm-dash-pane">
          <div className="pm-cust-grid">
            <div className="pm-cust-col">
              <h4><Heart size={16} /> Saved Wishlist ({savedItems.length})</h4>
              {savedItems.length === 0 ? (
                <p className="pm-empty-mini">No saved properties yet. Tap the heart icon on any listing or plot map unit to build your shortlist (stored locally in your browser).</p>
              ) : (
                <ul className="pm-saved-list">
                  {savedItems.map((item) => (
                    <li key={item.id}>
                      <div className="pm-saved-img"><Image src={item.img} alt={item.title} fill className="object-cover" /></div>
                      <div>
                        <strong>{item.title}</strong>
                        <span>{item.sub}</span>
                        <small>{item.status}</small>
                      </div>
                      <button type="button" onClick={() => onRemoveWishlist(item.id)} aria-label={`Remove ${item.title}`}>
                        <Trash2 size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pm-cust-col">
              <h4><Calendar size={16} /> Your Visit Requests ({customerBookings.length})</h4>
              {customerBookings.length === 0 ? (
                <p className="pm-empty-mini">No booking requests yet. Use the booking interface above to schedule an in-person visit or live virtual tour.</p>
              ) : (
                <ul className="pm-req-list">
                  {customerBookings.map((b) => (
                    <li key={b.ref}>
                      <span className="pm-insp-kicker">{b.ref} · {b.mode}</span>
                      <strong>{b.item}</strong>
                      <span>{b.date} · {b.slot}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function WishlistDrawer({
  open,
  onClose,
  items,
  onRemove,
  onRequestVisit,
}: {
  open: boolean;
  onClose: () => void;
  items: { id: string; title: string; subtitle: string; status: PropertyStatus; image: string }[];
  onRemove: (id: string) => void;
  onRequestVisit: (title: string) => void;
}) {
  if (!open) return null;
  return (
    <div className="pm-overlay" role="dialog" aria-modal="true" aria-label="Saved properties wishlist" onClick={onClose}>
      <div className="pm-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="pm-drawer-head">
          <div>
            <span className="pm-insp-kicker">Saved Locally</span>
            <h3>Your Wishlist ({items.length})</h3>
          </div>
          <button type="button" className="round" onClick={onClose} aria-label="Close wishlist">
            <X size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="pm-empty-mini">Save apartments or clickable plots using the heart icon to compare and request visits later.</p>
        ) : (
          <ul className="pm-saved-list">
            {items.map((item) => (
              <li key={item.id}>
                <div className="pm-saved-img"><Image src={item.image} alt={item.title} fill className="object-cover" /></div>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.subtitle}</span>
                  <small>{item.status}</small>
                </div>
                <button type="button" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.title}`}>
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 && (
          <div className="pm-drawer-foot">
            <button
              type="button"
              className="pm-btn-lime pm-full"
              onClick={() => {
                onClose();
                onRequestVisit(items.map((i) => i.title).slice(0, 2).join(' + '));
              }}
            >
              Book Visit for Saved Items <ArrowRight size={15} />
            </button>
            <a
              href={whatsappUrl(`Hello DNS Homes, please share details for my shortlisted properties: ${items.map((i) => i.title).join(', ')}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="pm-btn-wa pm-full"
            >
              <MessageCircle size={15} /> Send Shortlist on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
