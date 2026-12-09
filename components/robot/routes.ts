import type { Line } from './types';

/**
 * What the robot knows about the site it lives on.
 *
 * Every route carries its own pool of lines. The robot only ever says things
 * that are true of the page you are actually looking at — it does not recite
 * project statistics at you on the home page.
 *
 * Three flags drive behavior:
 *  - `quiet`: long-form reading. The robot stays present but stops talking.
 *  - `thin`:  the page is unfinished. Never recommend it, never talk it up.
 *  - `until`: on individual lines, an expiry date for time-bound claims.
 *
 * Sources are cited per line. Nothing here is generated. See lines.ts for the
 * rules this file follows.
 */

export type RouteKind = 'home' | 'index' | 'article' | 'project' | 'meta';

export interface RouteEntry {
  id: string;
  kind: RouteKind;
  /** Tested against the pathname, most specific entry first. */
  match: RegExp;
  lines: Line[];
  quiet?: boolean;
  thin?: boolean;
}

/* ------------------------------------------------------------------ *
 * Per-item lines, keyed by slug, for content/projects/.
 * ------------------------------------------------------------------ */

export const PROJECT_LINES: Record<string, Line[]> = {
  // src: public/research/climate-adaptive-drl-radiative-cooling.pdf (abstract)
  // and content/projects/radiative-cooling-control.mdx
  'radiative-cooling-control': [
    { text: '94.4% water savings in Seattle, ±0.5% across seeds. the variance is the part worth looking at.', mood: 'happy' },
    { text: 'SAC took Seattle, TD3 took Houston at 70.8%. Phoenix, Houston, Seattle — three seeds each.', mood: 'neutral' },
    { text: 'forecasts were worth +10.2 points in Seattle and −1.1 in Houston. that ablation is the interesting bit.', mood: 'thinking' },
    { text: 'the expansion runs Decision Transformers and Dreamer-style world models on 1.2 billion observations.', mood: 'thinking' },
    { text: 'the paper is on this page as a PDF. six pages. i have read it more times than anyone.', mood: 'wink' },
  ],
  // src: content/projects/lagrange-rx.mdx
  'lagrange-rx': [
    { text: 'this one won the National AI Hackathon. drug procurement under price ceilings.', mood: 'happy' },
    { text: 'legal on all 10,000 scenarios. the legality check is a separate module, on purpose.', mood: 'neutral' },
    { text: 'no LLM touches the math. the model reads documents, code does the numbers.', mood: 'thinking' },
  ],
  // src: content/projects/aral-basin-platform.mdx
  'aral-basin-platform': [
    { text: 'fifty years of satellites and 150 years of weather records, and the published work stops at random forests.', mood: 'surprised' },
    { text: "Prithvi-EO-2.0 — 600M parameters, NASA and IBM's — fine-tuned for dust storm early warning.", mood: 'happy' },
    { text: 'six modules: dust alerts, irrigation, water allocation, yield, salinity, crop disease.', mood: 'neutral' },
  ],
  // src: content/projects/zeroth-law-traffic.mdx
  'zeroth-law-traffic': [
    { text: 'one fixed camera, fourteen kinds of traffic event, and an alarm that may only look backwards.', mood: 'thinking' },
    { text: 'the detectors stay switched off until they are validated. he would rather ship nothing than ship a guess.', mood: 'neutral' },
    { text: 'both parts share one budget: three times the video length on a T4, or the output is thrown away.', mood: 'surprised' },
  ],
  // src: content/projects/sentinel.mdx
  sentinel: [
    { text: 'red team agents attack, blue team agents defend, both in real time. speed is the whole thesis.', mood: 'surprised' },
    { text: 'Cerebras at 1000-1700 tok/s blocks 70-80%. slow it to a few seconds and it catches 10-20%.', mood: 'thinking' },
    { text: 'it runs against OWASP Juice Shop — a hundred-plus documented vulnerabilities to chew on.', mood: 'neutral' },
  ],
  // src: content/projects/thermotouch.mdx
  thermotouch: [
    { text: 'melting paraffin does the cooling. no electricity on the cold side at all.', mood: 'happy' },
    { text: 'under 5g per actuator against 50g for Peltier. 2W against 125W.', mood: 'surprised' },
    { text: 'cooling in 5-10ms, heating in 250ms — matched to how much more sensitive we are to cold.', mood: 'thinking' },
  ],
  // src: content/projects/agentic-os.mdx
  'agentic-os': [
    { text: 'Arch and Hyprland, with the AI tooling wired into the desktop rather than sitting in a tab.', mood: 'neutral' },
    { text: 'it absorbed a separate assistant project — meeting transcription, diarization, a voice pipeline.', mood: 'thinking' },
  ],
  // src: content/projects/imamatdin-com.mdx
  'imamatdin-com': [
    { text: 'this one is the site you are standing in. i am a load-bearing part of it now.', mood: 'wink' },
    { text: 'Next.js, MDX, and a colour palette with exactly four variables. i use all four.', mood: 'happy' },
    { text: 'the whole thing is modelled on a notebook. da Vinci had codices, he has a content directory.', mood: 'neutral' },
  ],
  // src: content/projects/flowcored.mdx
  flowcored: [
    { text: 'Flowcored is his automation business. CRM pipelines, intake, drafting with human review gates.', mood: 'neutral' },
  ],
  // src: content/projects/agora-library-bot.mdx
  'agora-library-bot': [
    { text: 'a Telegram bot for cataloguing and sharing books between communities.', mood: 'neutral' },
  ],
  // src: content/projects/buildcored.mdx and buildcored.com
  buildcored: [
    { text: 'a builder community, 1,500+ members, all of it open source and MIT licensed.', mood: 'happy' },
    { text: 'four rules. my favourite is "if it runs, it counts". i barely run and i count.', mood: 'wink' },
  ],
};

/* ------------------------------------------------------------------ *
 * Route registry — most specific first, resolveRoute takes the first hit
 * ------------------------------------------------------------------ */

export const ROUTES: RouteEntry[] = [
  {
    id: 'project-detail',
    kind: 'project',
    match: /^\/projects\/[^/]+/,
    lines: [], // filled per-slug from PROJECT_LINES
  },
  {
    id: 'projects',
    kind: 'index',
    match: /^\/projects\/?$/,
    // src: content/projects/*.mdx
    lines: [
      { text: 'everything he has built or is building. hover one and i will tell you what it does.', mood: 'happy' },
      { text: 'the cooling one has the cleanest numbers, and a paper you can actually read.', mood: 'neutral' },
      { text: 'this order is deliberate, not chronological. the first one is first for a reason.', mood: 'wink' },
    ],
  },
  {
    id: 'library-detail',
    kind: 'article',
    match: /^\/library\/[^/]+/,
    quiet: true,
    lines: [],
  },
  {
    id: 'library',
    kind: 'index',
    match: /^\/library\/?$/,
    // src: pages/library/index.tsx, content/books/, pages/about.tsx (Reading)
    lines: [
      { text: 'the library. Russian literature mostly, and he reads several at once on purpose.', mood: 'happy' },
      { text: 'one fiction, one non-fiction, one philosophical, in parallel. he says it keeps his mind fresh.', mood: 'neutral' },
      { text: 'pull a spine off the shelf. each one has his notes behind it.', mood: 'wink' },
    ],
  },
  {
    id: 'writing-detail',
    kind: 'article',
    match: /^\/writing\/[^/]+/,
    quiet: true,
    lines: [],
  },
  {
    id: 'writing',
    kind: 'index',
    match: /^\/writing\/?$/,
    // src: pages/writing/index.tsx, content/writing/external.json, content/deep-dives/
    lines: [
      { text: 'two essays out on Medium, and a list of questions he has not answered yet.', mood: 'neutral' },
      { text: 'the questions are open on purpose. none of them is pretending to be finished.', mood: 'thinking' },
      { text: 'he writes to work out what he thinks. his words, on the about page.', mood: 'neutral' },
    ],
  },
  {
    id: 'about',
    kind: 'meta',
    match: /^\/about\/?$/,
    // src: pages/about.tsx
    lines: [
      { text: 'three native languages, English on top, German and Korean in progress. i manage one, and it has semicolons.', mood: 'wink' },
      { text: 'Nukus holds the second-largest collection of Russian avant-garde art in the world. in a desert.', mood: 'surprised' },
      { text: "Imamatdin means 'pillar of faith'. mine is more of a load-bearing div.", mood: 'wink' },
      { text: "he can't remember faces but never forgets a conversation. i have the opposite problem.", mood: 'thinking' },
    ],
  },
  {
    id: 'secret',
    kind: 'meta',
    match: /^\/secret\/?$/,
    lines: [
      { text: 'you found this on purpose. that is the kind of person the page is written for.', mood: 'surprised' },
    ],
  },
  {
    id: 'home',
    kind: 'home',
    match: /^\/$/,
    // src: pages/index.tsx — every line below is about THIS page's content.
    // Note there is no "and this is why he does it" line. He does not frame the
    // work that way, so neither does the robot.
    lines: [
      { text: 'AI, robotics and mechanical engineering, where they overlap. that is the whole pitch.', mood: 'happy' },
      { text: 'gap year, spent building. that is the opening line and it is accurate.', mood: 'happy' },
      { text: 'his team won the National AI Hackathon. the project is linked right there.', mood: 'happy' },
      { text: 'from Nukus, now in Tashkent.', mood: 'neutral' },
      { text: 'Dostoevsky, Tolstoy, Chekhov, and Ibrayim Yusupov. the library is up in the nav.', mood: 'neutral' },
      { text: 'uzbek, karakalpak, russian, english. German and Korean loading. i manage one and it has semicolons.', mood: 'wink' },
      { text: 'he writes to work out what he thinks. his words, not mine — mine are all curated.', mood: 'wink' },
      { text: 'he is open to internships, freelance builds and compute sponsorship. the email is in the footer.', mood: 'happy' },
    ],
  },
];

/** Universally true, safe on any page. Used only when a route pool runs dry. */
export const FALLBACK_LINES: Line[] = [
  { text: 'take your time. i am not going anywhere.', mood: 'neutral' },
  { text: 'everything on this site is hand-written. including me, unfortunately.', mood: 'wink' },
  { text: 'there is a command palette on ctrl-k, if clicking is not your thing.', mood: 'neutral' },
];

const DEFAULT_ROUTE: RouteEntry = { id: 'unknown', kind: 'meta', match: /.^/, lines: [] };

/** Strips query and hash, then finds the first matching entry. */
export function resolveRoute(rawPath: string): RouteEntry {
  const path = rawPath.split(/[?#]/)[0] || '/';
  return ROUTES.find((route) => route.match.test(path)) ?? DEFAULT_ROUTE;
}

/** The slug of a project page, or null if this isn't one. */
export function projectSlug(rawPath: string): string | null {
  const match = /^\/projects\/([^/?#]+)/.exec(rawPath);
  return match ? match[1] : null;
}

/** Drops lines whose validity window has passed — see Line.until. */
export function isCurrent(line: Line, now = new Date()): boolean {
  if (line.until && now > new Date(`${line.until}T23:59:59Z`)) return false;
  if (line.from && now < new Date(`${line.from}T00:00:00Z`)) return false;
  return true;
}

/** Everything the robot may say on a given path, freshest-first filtering applied. */
export function linesForPath(rawPath: string, now = new Date()): Line[] {
  const route = resolveRoute(rawPath);
  const slug = projectSlug(rawPath);
  const pool = slug ? PROJECT_LINES[slug] ?? [] : route.lines;
  return pool.filter((line) => isCurrent(line, now));
}
