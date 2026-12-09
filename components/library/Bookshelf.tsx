import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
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
const COVER_W = 144;
const GAP = 4;
const STAGE_GAP = 22;
const SHELF_PADDING = 8;
const TURN_MS = 380; // Must match --shelf-turn in library.css.

type Drag = { id: number; x: number; y: number; left: number; moved: boolean };

interface VolumeProps {
  book: ShelfBook;
  position: number;
  active: boolean;
  onSelect: (book: ShelfBook) => void;
  onHover: (event: PointerEvent<HTMLButtonElement>, title: string) => void;
  onLeave: () => void;
}

/** Mount artwork only while turning/open; keep it alive through the reverse
 * transition. The lightweight hinge stays mounted so a new selection never
 * starts from a freshly inserted, already-open transform. */
function Volume({ book, position, active, onSelect, onHover, onLeave }: VolumeProps) {
  const [retained, setRetained] = useState(false);
  useEffect(() => {
    if (active) {
      setRetained(true);
      return;
    }
    if (!retained) return;
    const timeout = window.setTimeout(() => setRetained(false), TURN_MS + 60);
    return () => window.clearTimeout(timeout);
  }, [active, retained]);

  const hasCover = active || retained;
  const style = {
    '--book-spine': book.spine,
    '--book-ink': book.ink,
    marginInlineStart: book.breakBefore ? STAGE_GAP : 0,
  } as CSSProperties;
  return (
    <button type="button"
      className={`library-book${active ? ' is-open' : ''}${hasCover ? ' has-cover' : ''}`}
      style={style}
      onPointerEnter={(event) => onHover(event, book.title)}
      onPointerLeave={onLeave}
      aria-label={`${book.title} by ${book.author}${active ? ', open book page' : ', show cover'}`}
      aria-expanded={active}
      onClick={() => onSelect(book)}
    >
      <span className="library-object" aria-hidden="true">
        <span className="library-spine">
          <span className="library-spine-label">
            <span className="library-spine-title">{book.title.split(':')[0].trim()}</span>
          </span>
          <span className="library-spine-number">{String(position).padStart(2, '0')}</span>
        </span>
        <span className="library-reveal">
          {hasCover && (
            <BookCover src={book.cover} fallback={book.fallback}
              title={book.title} author={book.author} eager />
          )}
        </span>
      </span>
    </button>
  );
}

/** Native horizontal scroll plus reversible CSS width/hinge transitions.
 * Only opening and closing volumes render artwork. No scroll-linked state. */
export function Bookshelf({ books }: { books: ShelfBook[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const revealTimer = useRef<number | undefined>(undefined);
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

  // Let the browser scroll smoothly to the selected book's final position.
  // A second, bounded check handles the growing scroll range at the far end.
  // Manual scroll gestures cancel the check, so it never fights the reader.
  const cancelReveal = () => {
    window.clearTimeout(revealTimer.current);
    revealTimer.current = undefined;
  };
  useEffect(() => {
    if (!open) return;
    const row = rowRef.current;
    const index = books.findIndex((book) => book.slug === open);
    if (!row || index < 0) return;
    let left = SHELF_PADDING + index * (SPINE_W + GAP);
    for (let i = 0; i <= index; i++) {
      if (books[i].breakBefore) left += STAGE_GAP;
    }
    const width = SPINE_W + COVER_W;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reveal = () => {
      const visibleLeft = row.scrollLeft;
      const visibleRight = visibleLeft + row.clientWidth;
      let next = visibleLeft;
      if (left < visibleLeft + SHELF_PADDING) next = left - SHELF_PADDING;
      else if (left + width + SHELF_PADDING > visibleRight) {
        next = left + width + SHELF_PADDING - row.clientWidth;
      }
      if (Math.abs(next - visibleLeft) > 2) {
        row.scrollTo({ left: Math.max(0, next), behavior: reduced ? 'auto' : 'smooth' });
      }
    };
    reveal();
    revealTimer.current = window.setTimeout(reveal, TURN_MS + 40);
    return () => window.clearTimeout(revealTimer.current);
  }, [open, books]);

  const nudge = (direction: number) => {
    cancelReveal();
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({
      left: direction * Math.max(SPINE_W + GAP, Math.round(row.clientWidth * 0.8)),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  const select = (book: ShelfBook) => {
    hideTooltip();
    if (open === book.slug) {
      void router.push(`/library/${book.slug}`);
      return;
    }
    setOpen(book.slug);
  };

  // Touch and pen keep their browser-native momentum and vertical gesture
  // handling. This small enhancement enables grab-to-scroll for a mouse.
  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    cancelReveal();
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
        onPointerDown={pointerDown} onPointerMove={pointerMove} onWheel={cancelReveal}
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
        {books.map((book, index) => (
          <Volume key={book.slug} book={book} position={index + 1} active={open === book.slug}
            onSelect={select} onHover={showTooltip} onLeave={hideTooltip} />
        ))}
      </div>
      <div className="library-plank" aria-hidden="true" />
      <div ref={tooltipRef} className="library-shelf-tooltip" aria-hidden="true" hidden />
      <button className="library-shelf-arrow left" type="button" aria-label="Scroll shelf left" onClick={() => nudge(-1)}>‹</button>
      <button className="library-shelf-arrow right" type="button" aria-label="Scroll shelf right" onClick={() => nudge(1)}>›</button>
    </section>
  );
}
