import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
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
const COVER_W = 148;

const heightFor = (slug: string) => {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) h = Math.imul(h ^ slug.charCodeAt(i), 16777619);
  return 196 + ((h >>> 0) % 27);
};

type OpenBook = { slug: string; side: 'left' | 'right'; width: number };
type Drag = { id: number; x: number; y: number; left: number; moved: boolean };

/** A native horizontal scroller. All books occupy fixed slots, and only the
 * selected book owns an image and a 3D transform. No scroll-linked rendering. */
export function Bookshelf({ books }: { books: ShelfBook[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<OpenBook | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: globalThis.PointerEvent) => {
      if (!rowRef.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener('pointerdown', closeOutside, { passive: true });
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  const nudge = (direction: number) => {
    const row = rowRef.current;
    if (!row) return;
    setOpen(null);
    row.scrollBy({
      left: direction * Math.max(SPINE_W + GAP, Math.round(row.clientWidth * 0.8)),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  const select = (book: ShelfBook, event: MouseEvent<HTMLButtonElement>) => {
    const row = rowRef.current;
    if (!row) return;
    if (open?.slug === book.slug) {
      void router.push(`/library/${book.slug}`);
      return;
    }
    const viewport = row.getBoundingClientRect();
    const spine = event.currentTarget.getBoundingClientRect();
    const left = Math.max(0, spine.left - viewport.left - GAP);
    const right = Math.max(0, viewport.right - spine.right - GAP);
    const side = right >= left ? 'right' : 'left';
    const width = Math.min(COVER_W, Math.floor(Math.max(left, right)));
    if (width < 48) {
      // Extremely narrow viewport: don't trap the book in an unusable preview.
      void router.push(`/library/${book.slug}`);
      return;
    }
    setOpen({ slug: book.slug, side, width });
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
          const active = open?.slug === book.slug ? open : null;
          const style = {
            '--book-height': `${heightFor(book.slug)}px`,
            '--book-spine': book.spine,
            '--book-ink': book.ink,
            marginInlineStart: book.breakBefore ? 22 : 0,
          } as CSSProperties;
          return (
            <button key={book.slug} type="button"
              className={`library-spine${active ? ' is-open' : ''}`}
              style={style}
              title={`${book.title} — ${book.author}`}
              aria-label={`${book.title} by ${book.author}${active ? ', open book page' : ', show cover'}`}
              aria-expanded={!!active}
              onClick={(event) => select(book, event)}
            >
              <span className="library-spine-title">{book.title}</span>
              {active && (
                <span className={`library-reveal reveal-${active.side}`}
                  style={{ width: active.width }}>
                  <BookCover src={book.cover} fallback={book.fallback}
                    title={book.title} author={book.author} eager />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="library-plank" aria-hidden="true" />
      <div className="library-shelf-controls">
        <span className="library-shelf-hint">
          {open ? 'tap again to open · esc to close' : 'swipe or drag to browse'}
        </span>
        <div className="library-shelf-arrows">
          <button type="button" aria-label="Scroll shelf left" onClick={() => nudge(-1)}>←</button>
          <button type="button" aria-label="Scroll shelf right" onClick={() => nudge(1)}>→</button>
        </div>
      </div>
    </section>
  );
}
