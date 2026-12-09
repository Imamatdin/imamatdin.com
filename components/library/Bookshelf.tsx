import { useRouter } from 'next/router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, PointerEvent } from 'react';
import { BookCover } from './BookCover';

export interface ShelfBook {
  slug: string;
  title: string;
  author: string;
  cover: string;
  fallback?: string | null;
  spine: string;
  ink: string;
  breakBefore?: boolean;
}

const SPINE_W = 38;
const GAP = 4;
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const heightFor = (slug: string) => {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) h = Math.imul(h ^ slug.charCodeAt(i), 16777619);
  return 196 + ((h >>> 0) % 27);
};

type Drag = { id: number; x: number; y: number; left: number; moved: boolean };

/** Native scrolling with lightweight spines. Opening reserves real space once,
 * then animates only the cover transform; neighbouring books never overlap.
 * No scroll-linked React rendering. */
export function Bookshelf({ books }: { books: ShelfBook[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const anchor = useRef<number | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return;
    let width = row.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width !== row.clientWidth) {
        width = row.clientWidth;
        setOpen(null);
      }
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  // Keep hover labels out of React's render path. Scrolling only hides an
  // already-visible label; no layout measurements or state updates per frame.
  const hideTooltip = () => {
    const tip = tooltipRef.current;
    if (tip && !tip.hidden) tip.hidden = true;
  };
  const positionTooltip = (book: HTMLElement) => {
    const row = rowRef.current;
    const tip = tooltipRef.current;
    if (!row || !tip || tip.hidden) return;
    const rect = book.getBoundingClientRect();
    const viewport = row.getBoundingClientRect();
    const x = rect.left - viewport.left + SPINE_W / 2 - tip.offsetWidth / 2;
    tip.style.left = Math.max(0, Math.min(viewport.width - tip.offsetWidth, x)) + 'px';
  };
  const showTooltip = (event: PointerEvent<HTMLButtonElement>, title: string) => {
    if (event.pointerType !== 'mouse' || drag.current?.moved ||
        !window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)').matches) return;
    const tip = tooltipRef.current;
    if (!tip) return;
    tip.textContent = title;
    tip.hidden = false;
    positionTooltip(event.currentTarget);
  };
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const hide = () => {
      const tip = tooltipRef.current;
      if (tip && !tip.hidden) tip.hidden = true;
    };
    row.addEventListener('scroll', hide, { passive: true });
    return () => row.removeEventListener('scroll', hide);
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: globalThis.PointerEvent) => {
      if (!rowRef.current?.closest('.library-shelf')?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener('pointerdown', closeOutside, { passive: true });
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  // Preserve the clicked spine's position when another book closes.
  // Bring the complete opened book into view before paint.
  useClientLayoutEffect(() => {
    const row = rowRef.current;
    const book = row?.querySelector<HTMLButtonElement>('.library-book.is-open');
    if (!row || !book) { anchor.current = null; return; }
    if (anchor.current !== null) {
      row.scrollLeft += book.getBoundingClientRect().left - anchor.current;
      anchor.current = null;
    }
    const viewport = row.getBoundingClientRect();
    const rect = book.getBoundingClientRect();
    if (rect.right > viewport.right - 2) {
      row.scrollLeft += rect.right - viewport.right + 2;
    } else if (rect.left < viewport.left + 2) {
      row.scrollLeft += rect.left - viewport.left - 2;
    }
  }, [open]);

  const nudge = (direction: number) => {
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({
      left: direction * Math.max(SPINE_W + GAP, Math.round(row.clientWidth * 0.8)),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  const select = (book: ShelfBook, event: MouseEvent<HTMLButtonElement>) => {
    const row = rowRef.current;
    if (!row) return;
    if (open === book.slug) {
      void router.push(`/library/${book.slug}`);
      return;
    }
    anchor.current = event.currentTarget.getBoundingClientRect().left;
    setOpen(book.slug);
  };

  // Touch and pen keep their browser-native momentum and vertical gesture
  // handling. This small enhancement enables grab-to-scroll for a mouse.
  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    suppressClick.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY,
      left: event.currentTarget.scrollLeft, moved: false };
  };
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 7) return;
      if (Math.abs(event.clientY - d.y) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      d.moved = true;
      suppressClick.current = true;
      hideTooltip();
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.classList.add('is-dragging');
    }
    event.currentTarget.scrollLeft = d.left - dx;
  };
  const pointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.classList.remove('is-dragging');
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <section className="library-shelf" aria-label="Interactive bookshelf">
      <div ref={rowRef} className="library-shelf-scroll"
        onPointerDown={pointerDown} onPointerMove={pointerMove}
        onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
        onLostPointerCapture={pointerEnd}
        onPointerLeave={(event) => { if (!drag.current?.moved) pointerEnd(event); }}
        onClickCapture={(event) => {
          if (suppressClick.current && event.detail !== 0) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}
        onKeyDown={(event) => { if (event.key === 'Escape') setOpen(null); }}
      >
        {books.map((book) => {
          const active = open === book.slug;
          const height = heightFor(book.slug);
          const style = {
            '--book-height': `${height}px`,
            '--book-natural-cover-width': `${Math.round(height * 2 / 3)}px`,
            '--book-spine': book.spine,
            '--book-ink': book.ink,
            marginInlineStart: book.breakBefore ? 22 : 0,
          } as CSSProperties;
          return (
            <button key={book.slug} type="button"
              className={`library-book${active ? ' is-open' : ''}`}
              style={style}
              onPointerEnter={(event) => showTooltip(event, book.title)}
              onPointerLeave={hideTooltip}
              aria-label={`${book.title} by ${book.author}${active ? ', open book page' : ', show cover'}`}
              aria-expanded={!!active}
              onClick={(event) => select(book, event)}
            >
              <span className="library-spine">
                <span className="library-spine-label">
                  <span className="library-spine-title">{book.title.split(':')[0].trim()}</span>
                </span>
              </span>
              {active && (
                <span className="library-reveal">
                  <BookCover src={book.cover} fallback={book.fallback}
                    title={book.title} author={book.author} eager />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="library-plank" aria-hidden="true" />
      <div ref={tooltipRef} className="library-shelf-tooltip" aria-hidden="true" hidden />
      <button className="library-shelf-arrow left" type="button" aria-label="Scroll shelf left" onClick={() => nudge(-1)}>‹</button>
      <button className="library-shelf-arrow right" type="button" aria-label="Scroll shelf right" onClick={() => nudge(1)}>›</button>
    </section>
  );
}
