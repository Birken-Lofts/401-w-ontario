'use client';

import { useRef, useState } from 'react';
import ImageSlot from '@/components/ImageSlot';
import PlanLightbox from '@/components/home/PlanLightbox';
import { FEATURED_FLOOR_PLANS } from '@/data/floorPlans';

export default function FloorPlans() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const close = () => {
    const i = openIndex;
    setOpenIndex(null);
    if (i !== null) triggerRefs.current[i]?.focus();
  };

  return (
    <section id="plans" className="section section-shell">
      <div className="section-heading-row">
        <h2>Floor plans</h2>
        <p className="section-intro">
          Studios, one- and two-bedrooms, and two-level duplexes — 465 to 1,305 sq ft. Original posts and beams in every plan.
        </p>
      </div>
      <div className="cards-3">
        {FEATURED_FLOOR_PLANS.map((p, i) => (
          <article key={p.unit} className="plan-card">
            <button
              type="button"
              className="plan-media plan-zoom"
              aria-label={`View larger floor plan — ${p.title} (${p.unit})`}
              onClick={() => setOpenIndex(i)}
              ref={(el) => {
                triggerRefs.current[i] = el;
              }}
            >
              <ImageSlot src={p.thumb} alt={p.alt} label={p.alt} fit="contain" />
            </button>
            <div className="plan-card-body">
              <span className="plan-status">
                {p.unit} &middot; {p.sqft.toLocaleString()} sq ft
              </span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              <a className="text-link" href="#contact">Inquire &rarr;</a>
            </div>
          </article>
        ))}
      </div>
      <PlanLightbox
        plans={FEATURED_FLOOR_PLANS.map(({ title, unit, sqft, large, alt }) => ({
          title,
          unit,
          sqft,
          large,
          alt,
        }))}
        openIndex={openIndex}
        onClose={close}
      />
    </section>
  );
}
