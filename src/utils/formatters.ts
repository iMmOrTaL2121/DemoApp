import { env } from '../config/env';
import type { Movie } from '../types/movie';

export function formatReleaseDate(dateStr: string): string {
  if (!dateStr) {
    return 'Release date TBA';
  }
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return dateStr;
  }
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRating(voteAverage: number): string {
  if (!Number.isFinite(voteAverage) || voteAverage <= 0) {
    return 'N/A';
  }
  return voteAverage.toFixed(1);
}

export function formatRuntime(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) {
    return null;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

export function getImageUrl(
  path: string | null,
  size: 'w342' | 'w500' | 'w780' = 'w500',
): string | null {
  if (!path) {
    return null;
  }
  return `${env.tmdbImageBaseUrl}/${size}${path}`;
}

export function getMoviePosterUrl(
  movie: Pick<Movie, 'posterPath' | 'posterUrlOverride'>,
  highQuality: boolean,
): string | null {
  if (movie.posterUrlOverride) {
    return movie.posterUrlOverride;
  }
  return getImageUrl(movie.posterPath, highQuality ? 'w500' : 'w342');
}

export function getMovieBackdropUrl(
  movie: Pick<Movie, 'backdropPath' | 'posterPath' | 'backdropUrlOverride' | 'posterUrlOverride'>,
): string | null {
  if (movie.backdropUrlOverride) {
    return movie.backdropUrlOverride;
  }
  return getImageUrl(movie.backdropPath ?? movie.posterPath, 'w780') ?? movie.posterUrlOverride ?? null;
}

export function buildAvatarDataUri(name: string): string {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'U';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4f46e5"/>
        <stop offset="100%" stop-color="#7c3aed"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="60" fill="url(#g)"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle"
      fill="#ffffff" font-family="sans-serif" font-size="44" font-weight="700">${initials}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
