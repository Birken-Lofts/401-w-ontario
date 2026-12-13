import Link from 'next/link';
import ImageSlot from '@/components/ImageSlot';
import UnitRenderings from './UnitRenderings';

const teaserPlans = [
  {
    title: 'Studio',
    body: '465 sq ft · sleeping cove · in-unit laundry',
    thumb: 'https://sitemap.pub/floor-plans/properties/birken-lofts/plans/214-small.webp',
    alt: 'Studio loft floor plan preview',
  },
  {
    title: 'One bedroom',
    body: '564–739 sq ft · kitchen island · corner & den layouts',
    thumb: 'https://sitemap.pub/floor-plans/properties/birken-lofts/plans/201-small.webp',
    alt: 'One-bedroom loft floor plan preview',
  },
  {
    title: 'Two bedroom & duplex',
    body: '815–1,305 sq ft · split bedrooms · two-level options',
    thumb: 'https://sitemap.pub/floor-plans/properties/birken-lofts/plans/202-small.webp',
    alt: 'Two-bedroom loft floor plan preview',
  },
];

export default function FloorPlans() {
  return (
    <section id="plans" className="section section-shell">
      <div className="section-heading-row">
        <h2>Floor plans</h2>
        <p className="section-intro">
          Studios, one- and two-bedrooms, and two-level duplexes &mdash; coming Fall 2027. Original
          posts and beams in every plan.
        </p>
      </div>
      <div className="cards-3">
        {teaserPlans.map((p) => (
          <article key={p.title} className="plan-card">
            <Link
              href="/floor-plans/"
              className="plan-media"
              aria-label={`Explore ${p.title.toLowerCase()} floor plans`}
            >
              <ImageSlot src={p.thumb} alt={p.alt} label={p.alt} fit="contain" />
            </Link>
            <div className="plan-card-body">
              <span className="plan-status">Coming Fall 2027</span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              <Link className="text-link" href="/floor-plans/">
                Learn more &rarr;
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="plans-teaser-cta">
        <Link className="btn btn-primary" href="/floor-plans/">
          Explore all floor plans
        </Link>
      </div>
      <UnitRenderings />
    </section>
  );
}
