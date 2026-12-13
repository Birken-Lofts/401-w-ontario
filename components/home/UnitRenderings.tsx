'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Maximize2, X } from 'lucide-react';
import StaticImg from '@/components/StaticImg';

const renderings = [
  {
    slug: 'living-room',
    title: 'Living room',
    alt: 'Sofas beneath exposed beams beside a tall factory window set in brick.',
  },
  {
    slug: 'kitchen',
    title: 'Kitchen',
    alt: 'Kitchen with stainless appliances and three stools at a charcoal peninsula.',
  },
  {
    slug: 'bedroom',
    title: 'Bedroom',
    alt: 'View across the bed toward the open closet and bedroom doorway.',
  },
  {
    slug: 'bathroom',
    title: 'Bathroom',
    alt: 'White vanity, mirrored cabinet and towel rail seen from the shower.',
  },
  {
    slug: 'open-plan',
    title: 'Open living area',
    alt: 'View from the kitchen peninsula across the living area to the loft windows.',
  },
  {
    slug: 'exposed-timber',
    title: 'Exposed timber',
    alt: 'Timber post and beams meeting the original plank ceiling.',
  },
  {
    slug: 'countertop',
    title: 'Kitchen counter',
    alt: 'Veined charcoal counter with an undermount sink and nickel faucet.',
  },
  {
    slug: 'sofa-weave',
    title: 'Upholstery',
    alt: 'Woven sofa upholstery, checked cushion and fringed throw in the living room.',
  },
  {
    slug: 'bedding',
    title: 'Bed linens',
    alt: 'Knitted green throw and linen pillows beside a reading light.',
  },
  {
    slug: 'vanity',
    title: 'Bath vanity',
    alt: 'White veined vanity top with a recessed basin and polished faucet.',
  },
].map(({ slug, title, alt }) => ({
  src: `/images/renderings/birken-lofts-403-${slug}`,
  title,
  alt: `Unit 403 rendering: ${alt}`,
}));

function slideNumber(index: number) {
  return String(index + 1).padStart(2, '0');
}

function RenderingImage({ index, fullSize = false }: { index: number; fullSize?: boolean }) {
  const { src, alt } = renderings[index];
  return (
    <StaticImg
      src={`${src}-960w.webp`}
      srcSet={fullSize
        ? `${src}-960w.webp 960w, ${src}-1920w.webp 1920w`
        : `${src}-480w.webp 480w, ${src}-960w.webp 960w`}
      sizes={fullSize
        ? 'min(94vw, 178vh)'
        : '(max-width: 768px) calc(100vw - 48px), (max-width: 1200px) calc((100vw - 120px) / 3), 360px'}
      alt={alt}
      width={960}
      height={540}
      loading={fullSize ? 'eager' : 'lazy'}
    />
  );
}

function advance(track: HTMLDivElement | null, direction: number) {
  if (!track) return;
  const [first, second] = track.children;
  const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
  const last = Math.round((track.scrollWidth - track.clientWidth) / step);
  const next = Math.round(track.scrollLeft / step) + direction;
  if (next < 0 || next > last) {
    track.scrollTo({ left: next < 0 ? track.scrollWidth : 0, behavior: 'instant' });
  } else {
    track.scrollTo({ left: next * step });
  }
}

function GalleryArrows({ onStep }: { onStep: (direction: number) => void }) {
  return (
    <div className="gallery-arrows">
      <button type="button" aria-label="Previous rendering" onClick={() => onStep(-1)}>
        <ArrowLeft size={20} aria-hidden="true" />
      </button>
      <button type="button" aria-label="Next rendering" onClick={() => onStep(1)}>
        <ArrowRight size={20} aria-hidden="true" />
      </button>
    </div>
  );
}

function Lightbox({ start, onClose }: { start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(start);

  useLayoutEffect(() => {
    const lightbox = dialog.current;
    const slides = track.current;
    if (!lightbox || !slides) return;
    lightbox.showModal();
    slides.scrollTo({ left: start * slides.clientWidth, behavior: 'instant' });

    let lastWheel = -Infinity;
    let lastDirection = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      const { deltaX, deltaY, timeStamp } = event;
      const direction = Math.sign(Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY);
      if (!direction) return;
      if (direction !== lastDirection || timeStamp - lastWheel > 180) advance(slides, direction);
      lastDirection = direction;
      lastWheel = timeStamp;
    };
    lightbox.addEventListener('wheel', onWheel, { passive: false });
    return () => lightbox.removeEventListener('wheel', onWheel);
  }, [start]);

  return (
    <dialog
      className="unit-lightbox"
      ref={dialog}
      aria-label="Unit 403 interior renderings"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        advance(track.current, event.key === 'ArrowRight' ? 1 : -1);
      }}
    >
      <div className="gallery-bar">
        <span className="eyebrow eyebrow-line">Unit 403</span>
        <button type="button" aria-label="Close lightbox" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div
        className="gallery-track"
        ref={track}
        onScroll={({ currentTarget }) => {
          if (!currentTarget.clientWidth) return;
          const index = Math.round(currentTarget.scrollLeft / currentTarget.clientWidth);
          setCurrent(Math.max(0, Math.min(index, renderings.length - 1)));
        }}
      >
        {renderings.map(({ src }, index) => (
          <RenderingImage key={src} index={index} fullSize={index === current} />
        ))}
      </div>
      <div className="gallery-bar">
        <span className="gallery-caption" aria-live="polite" aria-atomic="true">
          <span className="gallery-number">{slideNumber(current)} / {renderings.length}</span>
          {renderings[current].title}
        </span>
        <GalleryArrows onStep={(direction) => advance(track.current, direction)} />
      </div>
    </dialog>
  );
}

export default function UnitRenderings() {
  const track = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <section
      className="unit-gallery"
      aria-labelledby="unit-gallery-heading"
      aria-roledescription="carousel"
    >
      <div className="gallery-bar">
        <span className="eyebrow eyebrow-line">Interior renderings</span>
        <h3 id="unit-gallery-heading">Inside Unit 403</h3>
        <GalleryArrows onStep={(direction) => advance(track.current, direction)} />
      </div>
      <div className="gallery-track" ref={track}>
        {renderings.map(({ src, title }, index) => (
          <a
            key={src}
            href={`${src}-1920w.webp`}
            aria-haspopup="dialog"
            aria-label={`View ${title.toLowerCase()} rendering, ${index + 1} of ${renderings.length}`}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              event.currentTarget.focus({ preventScroll: true });
              setSelected(index);
            }}
          >
            <RenderingImage index={index} />
            <span className="gallery-caption">
              <span className="gallery-number">{slideNumber(index)}</span>
              {title}
              <Maximize2 size={16} aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>
      <p>Furnishings, finishes and exterior views are illustrative.</p>
      {selected !== null && <Lightbox start={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
