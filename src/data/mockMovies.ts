import type { Genre, Movie, MovieDetails, MovieFeedType } from '../types/movie';

interface MockMovieSeed {
  id: number;
  title: string;
  tagline: string;
  overview: string;
  releaseDate: string;
  voteAverage: number;
  voteCount: number;
  runtime: number;
  genres: Genre[];
  accentStart: string;
  accentEnd: string;
  feeds: MovieFeedType[];
}

function makePosterDataUri(title: string, year: string, start: string, end: string): string {
  const safeTitle = title
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const words = safeTitle.split(' ');
  const line1 = words.slice(0, 2).join(' ');
  const line2 = words.slice(2, 4).join(' ');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${start}"/>
        <stop offset="100%" stop-color="${end}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="600" fill="url(#bg)"/>
    <circle cx="320" cy="110" r="95" fill="rgba(255,255,255,0.08)"/>
    <circle cx="70" cy="480" r="130" fill="rgba(255,255,255,0.06)"/>
    <rect x="32" y="36" width="84" height="32" rx="16" fill="rgba(15,23,42,0.45)"/>
    <text x="74" y="57" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="700">${year}</text>
    <text x="32" y="455" fill="#ffffff" font-family="sans-serif" font-size="32" font-weight="800">${line1}</text>
    <text x="32" y="498" fill="rgba(255,255,255,0.9)" font-family="sans-serif" font-size="28" font-weight="700">${line2}</text>
    <text x="32" y="550" fill="rgba(255,255,255,0.7)" font-family="sans-serif" font-size="14" font-weight="600">CINEPULSE DEMO CATALOG</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeBackdropDataUri(start: string, end: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${start}"/>
        <stop offset="100%" stop-color="${end}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <circle cx="640" cy="120" r="180" fill="rgba(255,255,255,0.08)"/>
    <circle cx="150" cy="360" r="210" fill="rgba(255,255,255,0.05)"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const GENRES = {
  action: { id: 28, name: 'Action' },
  adventure: { id: 12, name: 'Adventure' },
  animation: { id: 16, name: 'Animation' },
  comedy: { id: 35, name: 'Comedy' },
  drama: { id: 18, name: 'Drama' },
  mystery: { id: 9648, name: 'Mystery' },
  scifi: { id: 878, name: 'Science Fiction' },
  thriller: { id: 53, name: 'Thriller' },
};

const MOCK_SEEDS: MockMovieSeed[] = [
  {
    id: 9001,
    title: 'Orbital Drift',
    tagline: 'Beyond the edge of signal, every second counts.',
    overview:
      'When a solar storm severs communications with a deep-space relay station, a salvage pilot and an orbital engineer must guide the crew home before their oxygen reserves run dry.',
    releaseDate: '2026-09-18',
    voteAverage: 8.4,
    voteCount: 1840,
    runtime: 134,
    genres: [GENRES.scifi, GENRES.thriller, GENRES.drama],
    accentStart: '#1d4ed8',
    accentEnd: '#0f172a',
    feeds: ['trending', 'popular'],
  },
  {
    id: 9002,
    title: 'The Glass Cartographer',
    tagline: 'Every map hides a second city.',
    overview:
      'An archivist in Lisbon uncovers a series of hand-blown glass maps that chart forgotten subterranean passages beneath the city—and someone willing to kill to keep them buried.',
    releaseDate: '2026-10-02',
    voteAverage: 7.9,
    voteCount: 920,
    runtime: 118,
    genres: [GENRES.mystery, GENRES.thriller],
    accentStart: '#0f766e',
    accentEnd: '#1e293b',
    feeds: ['trending'],
  },
  {
    id: 9003,
    title: 'Crimson Harbor',
    tagline: 'Old debts surface with the tide.',
    overview:
      'Returning to his coastal hometown after a decade away, a former dockworker is drawn into a high-stakes standoff between rival salvage crews and a corrupt harbor authority.',
    releaseDate: '2026-08-14',
    voteAverage: 7.6,
    voteCount: 1310,
    runtime: 126,
    genres: [GENRES.action, GENRES.drama],
    accentStart: '#991b1b',
    accentEnd: '#1f2937',
    feeds: ['trending', 'popular'],
  },
  {
    id: 9004,
    title: 'Paper Lantern Sky',
    tagline: 'One summer to find the voice you lost.',
    overview:
      'Two teenage musicians spending the summer restoring an abandoned mountainside theater discover a reel of unreleased recordings that transforms their town festival.',
    releaseDate: '2026-07-24',
    voteAverage: 8.2,
    voteCount: 1520,
    runtime: 109,
    genres: [GENRES.animation, GENRES.drama],
    accentStart: '#d97706',
    accentEnd: '#7c2d12',
    feeds: ['trending', 'popular'],
  },
  {
    id: 9005,
    title: 'Velocity Nine',
    tagline: 'No brakes. No backup.',
    overview:
      'A courier carrying an encrypted biometric drive across three borders has twelve hours to outmaneuver an autonomous pursuit network.',
    releaseDate: '2026-11-06',
    voteAverage: 7.4,
    voteCount: 2140,
    runtime: 115,
    genres: [GENRES.action, GENRES.thriller],
    accentStart: '#4f46e5',
    accentEnd: '#111827',
    feeds: ['popular', 'trending'],
  },
  {
    id: 9006,
    title: 'Echoes of Meridian',
    tagline: 'Memory is the last frontier.',
    overview:
      'After a clinical trial restores lost childhood memories with uncanny precision, a neurologist begins noticing shared recollections among strangers who have never met.',
    releaseDate: '2026-06-12',
    voteAverage: 8.1,
    voteCount: 1105,
    runtime: 128,
    genres: [GENRES.scifi, GENRES.mystery],
    accentStart: '#6d28d9',
    accentEnd: '#0f172a',
    feeds: ['trending'],
  },
  {
    id: 9007,
    title: 'Sunday at Baker Street',
    tagline: 'Three siblings, one bakery, zero recipes.',
    overview:
      'When their grandmother leaves them a beloved neighborhood bakery for a single summer, three wildly different siblings must work together to keep the ovens lit.',
    releaseDate: '2026-05-29',
    voteAverage: 7.5,
    voteCount: 840,
    runtime: 104,
    genres: [GENRES.comedy, GENRES.drama],
    accentStart: '#be185d',
    accentEnd: '#4c1d95',
    feeds: ['popular'],
  },
  {
    id: 9008,
    title: 'Northbound Express',
    tagline: 'Twelve cars. One storm. Everyone has a secret.',
    overview:
      'Stranded in an alpine blizzard, passengers aboard a luxury sleeper train must piece together who sabotaged the locomotive before temperatures drop below survival.',
    releaseDate: '2026-11-20',
    voteAverage: 7.8,
    voteCount: 1690,
    runtime: 122,
    genres: [GENRES.mystery, GENRES.drama],
    accentStart: '#0369a1',
    accentEnd: '#0f172a',
    feeds: ['trending', 'popular'],
  },
  {
    id: 9009,
    title: 'Sunstone Raiders',
    tagline: 'Fortune favors the curious.',
    overview:
      'A disgraced archaeologist teams up with a desert bush pilot to locate a solar observatory lost beneath shifting dunes for two millennia.',
    releaseDate: '2026-04-17',
    voteAverage: 7.3,
    voteCount: 1980,
    runtime: 121,
    genres: [GENRES.adventure, GENRES.action],
    accentStart: '#b45309',
    accentEnd: '#292524',
    feeds: ['popular', 'trending'],
  },
  {
    id: 9010,
    title: 'Clockwork Canary',
    tagline: 'Tiny wings, giant courage.',
    overview:
      'In a bustling steampunk metropolis, a mechanical songbird escapes its workshop to rescue its inventor from a ruthless clocktower guild.',
    releaseDate: '2026-03-27',
    voteAverage: 8.0,
    voteCount: 1440,
    runtime: 98,
    genres: [GENRES.animation, GENRES.adventure],
    accentStart: '#047857',
    accentEnd: '#064e3b',
    feeds: ['popular', 'trending'],
  },
  {
    id: 9011,
    title: 'Signal in the Pines',
    tagline: 'Listen closely when the forest goes quiet.',
    overview:
      'A park ranger monitoring remote weather beacons picks up an impossible analog broadcast from a fire lookout tower closed thirty years ago.',
    releaseDate: '2026-10-23',
    voteAverage: 7.7,
    voteCount: 730,
    runtime: 112,
    genres: [GENRES.mystery, GENRES.thriller],
    accentStart: '#166534',
    accentEnd: '#052e16',
    feeds: ['trending', 'popular'],
  },
  {
    id: 9012,
    title: 'Zero Hour Protocol',
    tagline: 'Trust is the hardest code to crack.',
    overview:
      'Two rival cybersecurity analysts are forced into an uneasy alliance when an automated grid worm threatens to black out three coastal megacities.',
    releaseDate: '2026-08-28',
    voteAverage: 7.2,
    voteCount: 1590,
    runtime: 119,
    genres: [GENRES.action, GENRES.thriller],
    accentStart: '#334155',
    accentEnd: '#020617',
    feeds: ['popular'],
  },
];

function toMovie(seed: MockMovieSeed): Movie {
  const year = seed.releaseDate.slice(0, 4) || '2026';
  return {
    id: seed.id,
    title: seed.title,
    overview: seed.overview,
    posterPath: null,
    backdropPath: null,
    posterUrlOverride: makePosterDataUri(seed.title, year, seed.accentStart, seed.accentEnd),
    backdropUrlOverride: makeBackdropDataUri(seed.accentStart, seed.accentEnd),
    releaseDate: seed.releaseDate,
    voteAverage: seed.voteAverage,
    voteCount: seed.voteCount,
    genreIds: seed.genres.map((g) => g.id),
    genres: seed.genres,
  };
}

const PAGE_SIZE = 6;

export function getMockMoviesPage(
  feed: MovieFeedType,
  page: number,
): { movies: Movie[]; page: number; totalPages: number } {
  const feedItems = MOCK_SEEDS.filter((seed) => seed.feeds.includes(feed));
  const ordered = feed === 'popular' ? [...feedItems].reverse() : feedItems;
  const totalPages = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * PAGE_SIZE;
  const slice = ordered.slice(start, start + PAGE_SIZE).map(toMovie);

  return {
    movies: slice,
    page: safePage,
    totalPages,
  };
}

export function getMockMovieDetails(movieId: number): MovieDetails | null {
  const seed = MOCK_SEEDS.find((item) => item.id === movieId);
  if (!seed) {
    return null;
  }
  const base = toMovie(seed);
  return {
    ...base,
    genres: seed.genres,
    runtime: seed.runtime,
    tagline: seed.tagline,
    status: 'Released',
  };
}
