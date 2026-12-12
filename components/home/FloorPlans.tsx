'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';

const EXPLORER_SCRIPT = 'https://sitemap.pub/floor-plans/index.js';
const EXPLORER_FALLBACK_URL = 'https://sitemap.pub/birken-lofts/';

let explorerScriptFailed = false;

export default function FloorPlans() {
  const explorerRef = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (explorerScriptFailed) setLoadFailed(true);
    const el = explorerRef.current;
    if (!el) return;

    const onReady = () => setReady(true);
    if (el.shadowRoot?.querySelector('.explorer')) {
      setReady(true);
    }

    const onClick = (event: MouseEvent) => {
      const link = event
        .composedPath()
        .find((node): node is HTMLAnchorElement => node instanceof HTMLAnchorElement);
      if (!link) return;

      // Intercept Contact Us links inside the explorer's open shadow root so we
      // close any open <dialog> first and scroll to the local #contact section
      // on production, preview URLs, and localhost alike.
      let isContactLink = false;
      try {
        const url = new URL(link.href, window.location.href);
        isContactLink = url.hash === '#contact';
      } catch {
        isContactLink = link.getAttribute('href')?.includes('#contact') ?? false;
      }
      if (!isContactLink) return;

      event.preventDefault();

      el.shadowRoot?.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((dialog) => {
        dialog.close();
      });

      const target = document.getElementById('contact');
      if (target) {
        if (window.location.hash !== '#contact') {
          window.history.pushState(null, '', '#contact');
        }
        // Defer scroll until after native <dialog>.close() finishes releasing
        // top-layer inertness and restoring focus, so the scroll is never cancelled.
        window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        window.location.assign('/#contact');
      }
    };

    el.addEventListener('plans-ready', onReady);
    el.addEventListener('click', onClick);
    return () => {
      el.removeEventListener('plans-ready', onReady);
      el.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <section id="plans" className="section plans-section">
      <div className="section-shell">
        <div className="section-heading-row">
          <h2>Floor plans</h2>
          <p className="section-intro">
            Studios, one- and two-bedrooms, and two-level duplexes &mdash; explore every floor and
            residence. Original posts and beams in every plan.
          </p>
        </div>
      </div>
      <property-floor-plans
        ref={explorerRef}
        property="birken-lofts"
        className="plans-explorer"
        data-ready={ready ? 'true' : undefined}
        data-failed={loadFailed ? 'true' : undefined}
      >
        <div className="section-shell plans-fallback">
          <p>
            {loadFailed
              ? 'The interactive floor plan explorer could not load here.'
              : 'Loading interactive floor plans\u2026'}
          </p>
          <a
            className="text-link"
            href={EXPLORER_FALLBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            View floor plans on sitemap.pub &rarr;
          </a>
        </div>
      </property-floor-plans>
      <Script
        id="sitemap-floor-plans"
        src={EXPLORER_SCRIPT}
        type="module"
        strategy="afterInteractive"
        onError={() => {
          explorerScriptFailed = true;
          setLoadFailed(true);
        }}
      />
    </section>
  );
}
