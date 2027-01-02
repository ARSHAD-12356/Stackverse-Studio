'use client';

import { ArrowRight, Check, MapPin, MessageCircle, Ruler } from 'lucide-react';
import { projects, whatsappUrl } from '@/config/client';
import { Details, Picture } from '@/components/demo/Tools';

export function Directory() {
  return (
    <div className="wrap">
      <div className="cl-section-head">
        <div>
          <span className="cl-eyebrow">Our Portfolio</span>
          <h2>Featured Projects &amp; Plots</h2>
        </div>
        <p className="cl-section-desc">
          Explore ready-to-enquire residential apartments and plotted communities developed by DNS Homes across Bihar.
        </p>
      </div>

      <div className="cl-property-grid">
        {projects.map((p) => (
          <article key={p.name} className="cl-card">
            <div className="cl-card-media">
              <Picture photo={p.image} sizes="(max-width: 760px) 100vw, 50vw" />
              <span className="cl-badge" data-kind={p.kind.toLowerCase()}>
                {p.kind}
              </span>
            </div>

            <div className="cl-card-body">
              <div className="cl-card-top">
                <h3>{p.name}</h3>
                <p className="cl-card-loc">
                  <MapPin size={14} aria-hidden="true" />
                  <span>{p.location}</span>
                </p>
              </div>

              <p className="cl-card-copy">{p.description}</p>

              <div className="cl-card-spec">
                <Ruler size={15} aria-hidden="true" />
                <span>{p.sizes}</span>
              </div>

              <ul className="cl-card-features">
                {p.features.slice(0, 3).map((feature) => (
                  <li key={feature}>
                    <Check size={13} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="cl-card-actions">
                <Details project={p} className="cl-card-detail-btn">
                  View Details <ArrowRight size={15} aria-hidden="true" />
                </Details>
                <a
                  href={whatsappUrl(`Hello DNS Homes, please share details, availability and brochure for ${p.name} (${p.location}).`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cl-card-wa-btn"
                  aria-label={`Enquire about ${p.name} on WhatsApp`}
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
