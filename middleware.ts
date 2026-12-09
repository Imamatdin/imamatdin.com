import { NextRequest, NextResponse } from 'next/server';

// Only the reviewed individual studies are redirected. The homepage, catalogue,
// shared styles, and the original MDX project records are not modified.
const STUDIES: Record<string, string> = {
  '/projects/thermotouch': 'thermotouch',
  '/projects/sentinel': 'sentinel',
  '/projects/radiative-cooling-control': 'radiative-cooling-control',
  '/projects/zeroth-law-traffic': 'zeroth-law-traffic',
};

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/\/$/, '');
  const slug = STUDIES[pathname];
  if (!slug || request.nextUrl.searchParams.get('notes') === '1') {
    return NextResponse.next();
  }
  const destination = request.nextUrl.clone();
  destination.pathname = '/project-studies/' + slug + '.html';
  return NextResponse.redirect(destination, 307);
}

export const config = {
  matcher: [
    '/projects/thermotouch',
    '/projects/sentinel',
    '/projects/radiative-cooling-control',
    '/projects/zeroth-law-traffic',
  ],
};
