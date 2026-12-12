'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';

const EXPLORER_SCRIPT = 'https://sitemap.pub/floor-plans/index.js';
const EXPLORER_FALLBACK_URL = 'https://sitemap.pub/birken-lofts/';

let explorerScriptFailed = false;

export default function FloorPlanExplorer() {
  const router = useRouter();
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
      // close any open <dialog> first and navigate back to /#contact across
      // production, preview URLs, and localhost alike.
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

      const localTarget = document.getElementById('contact');
      if (localTarget) {
        if (window.location.hash !== '#contact') {
          window.history.pushState(null, '', '#contact');
        }
        window.requestAnimationFrame(() => {
          localTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        window.requestAnimationFrame(() => {
          router.push('/#contact');
        });
      }
    };

    el.addEventListener('plans-ready', onReady);
    el.addEventListener('click', onClick);
    return () => {
      el.removeEventListener('plans-ready', onReady);
      el.removeEventListener('click', onClick);
    };
  }, [router]);

  return (
    <>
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
    </>
  );
}
