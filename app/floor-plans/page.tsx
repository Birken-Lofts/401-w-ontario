import type { Metadata } from 'next';
import Link from 'next/link';
import FloorPlanExplorer from '@/components/floor-plans/FloorPlanExplorer';
import { OG_DEFAULTS } from '@/lib/seo';

const URL = 'https://birkenlofts.com/floor-plans/';
const DESCRIPTION =
  'Explore all 57 loft floor plans at Birken Lofts in River North, Chicago — studios, one- and two-bedrooms, and two-level duplexes. Coming Fall 2027.';

export const metadata: Metadata = {
  title: 'Floor Plans | Birken Lofts',
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    ...OG_DEFAULTS,
    title: 'Floor Plans | Birken Lofts',
    description: DESCRIPTION,
    type: 'website',
    url: URL,
    images: [
      {
        url: 'https://birkenlofts.com/images/og/birken-lofts-og.jpg',
        width: 1200,
        height: 630,
        alt: 'Birken Lofts — 401 W. Ontario Street, Chicago',
      },
    ],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Birken Lofts Floor Plans',
  description: DESCRIPTION,
  url: URL,
  isPartOf: { '@type': 'WebSite', name: 'Birken Lofts', url: 'https://birkenlofts.com/' },
  publisher: { '@type': 'Organization', name: 'Birken Lofts', url: 'https://birkenlofts.com' },
  about: {
    '@type': 'ApartmentComplex',
    name: 'Birken Lofts',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '401 W. Ontario Street',
      addressLocality: 'Chicago',
      addressRegion: 'IL',
      postalCode: '60654',
      addressCountry: 'US',
    },
  },
};

export default function FloorPlansPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="floor-plans-header container">
        <span className="tag tag-accent">Coming Fall 2027</span>
        <h1>Floor Plans</h1>
        <p className="floor-plans-lede">
          Fifty-seven studios, one- and two-bedrooms, and two-level duplexes inside the 1905
          S.&nbsp;Birkenstein &amp; Sons Building &mdash; explore every floor and residence, then{' '}
          <Link href="/#contact">inquire for details</Link>.
        </p>
      </header>
      <section className="floor-plans-band" aria-label="Interactive floor plan explorer">
        <FloorPlanExplorer />
      </section>
      <section className="floor-plans-cta container" aria-label="Inquire about floor plans">
        <div>
          <span className="eyebrow">Coming Fall 2027</span>
          <h2>Interested in a residence?</h2>
          <p>
            Join the interest list to receive leasing updates, availability, and preview
            opportunities as construction progresses.
          </p>
        </div>
        <Link className="btn btn-primary" href="/#contact">
          Inquire for more info
        </Link>
      </section>
    </main>
  );
}
