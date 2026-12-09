import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const booksDirectory = path.join(process.cwd(), 'content/books');

interface CoverSource { local: string; remote?: string; source: string; spine: string; ink: string }
const coverSources: Record<string, CoverSource> = JSON.parse(
  fs.readFileSync(path.join(booksDirectory, 'cover-sources.json'), 'utf8')
);

function editionCover(slug: string, fallback: string | null) {
  const entry = coverSources[slug];
  if (!entry) return { coverImage: fallback, coverFallback: null };
  const local = '/library/covers/' + entry.local;
  const coverImage = fs.existsSync(path.join(process.cwd(), 'public/library/covers', entry.local))
    ? local
    : entry.remote ?? fallback;
  return {
    coverImage,
    coverFallback: fallback,
    ...(coverImage !== fallback ? { spineColor: entry.spine, textColor: entry.ink } : {}),
  };
}

export type BookCollection = 'library' | 'foundations';

// Core study texts, kept separate from the general reading library.
// New books can opt into either collection in their frontmatter.
const FOUNDATION_SLUGS = new Set([
  'stewart-calculus',
  'stroustrup-programming-principles',
  'kleppner-introduction-to-mechanics',
  'velleman-how-to-prove-it',
  'polya-how-to-solve-it',
  'strang-introduction-to-linear-algebra',
  'harris-digital-design-and-computer-architecture',
  'nand2tetris-elements-of-computing-systems',
  'ostep-operating-systems-three-easy-pieces',
  'lynch-park-modern-robotics',
  'kiely-inference-engineering',
]);

export interface Book {
  slug: string;
  title: string;
  author: string;
  link?: string | null;
  /** Reading/started or finished; legacy plan statuses are normalized on load. */
  status?: 'reading' | 'next' | 'later' | 'finished' | 'want-to-read' | null;
  kind?: 'book' | 'essay' | 'talk' | null;
  /** The reading-plan set, e.g. "Set 2 · Oct 10–15", with its sort position. */
  set?: string | null;
  setOrder?: number | null;
  order?: number | null;
  year?: number | null;
  rating?: number | null;
  date?: string | null;
  content?: string | null;
  spineColor?: string | null;
  textColor?: string | null;
  coverImage?: string | null;
  coverFallback?: string | null;
  category?: string | string[] | null;
  collection?: BookCollection | null;
}

export function getAllBooks(): Book[] {
  // Check if books directory exists
  if (!fs.existsSync(booksDirectory)) {
    console.warn('Books directory not found at:', booksDirectory);
    return [];
  }

  const fileNames = fs.readdirSync(booksDirectory);
  
  const books = fileNames
    .filter(fileName => fileName.endsWith('.md') || fileName.endsWith('.mdx'))
    .map(fileName => {
      const slug = fileName.replace(/\.mdx?$/, '');
      const fullPath = path.join(booksDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      const { data, content } = matter(fileContents);

      return {
        slug,
        title: data.title || slug,
        author: data.author || 'Unknown',
        link: data.link || `/books/${slug}`,
        year: data.year || null,
        rating: data.rating || null,
        date: data.date || null,
        content: content || null,
        spineColor: data.spineColor || null,
        textColor: data.textColor || null,
        ...data,
        // Preserve completed legacy entries (which had no explicit status).
        // Treat every previously unfinished stage as reading/started.
        status: data.status == null || data.status === 'finished' ? 'finished' : 'reading',
        ...editionCover(slug, data.coverImage || null),
        collection: data.collection === 'foundations' || data.collection === 'library'
          ? data.collection
          : FOUNDATION_SLUGS.has(slug) ? 'foundations' : 'library',
      } as Book;
    });

  // Sort by date if available, otherwise by title
  return books.sort((a, b) => {
    if (a.date && b.date) {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
    return a.title.localeCompare(b.title);
  });
}

export function getBookBySlug(slug: string): Book | null {
  const books = getAllBooks();
  return books.find(book => book.slug === slug) || null;
}

export function getBooksByStatus(status: Book['status']): Book[] {
  return getAllBooks().filter(book => book.status === status);
}