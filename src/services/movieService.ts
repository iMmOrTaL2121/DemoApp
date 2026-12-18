import { env } from '../config/env';
import { getMockMovieDetails, getMockMoviesPage } from '../data/mockMovies';
import type {
  Genre,
  Movie,
  MovieDetails,
  MovieFeedType,
  PaginatedMoviesResult,
} from '../types/movie';
import { fetchJson } from './httpClient';

interface TmdbMovieDto {
  id: number;
  title?: string;
  original_title?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  genres?: Genre[];
  runtime?: number | null;
  tagline?: string;
  status?: string;
}

interface TmdbPagedResponse {
  page: number;
  total_pages: number;
  results: TmdbMovieDto[];
}

interface TmdbGenresResponse {
  genres: Genre[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000;

const feedPageCache = new Map<string, CacheEntry<PaginatedMoviesResult>>();
const movieDetailsCache = new Map<number, CacheEntry<MovieDetails>>();
let genresCache: CacheEntry<Map<number, string>> | null = null;

function getCached<T>(entry: CacheEntry<T> | undefined | null): T | null {
  if (!entry) {
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    return null;
  }
  return entry.value;
}

function buildCacheEntry<T>(value: T): CacheEntry<T> {
  return {
    value,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };
}

function buildTmdbRequest(
  path: string,
  params: Record<string, string> = {},
): { url: string; headers: HeadersInit } {
  const url = new URL(`${env.tmdbBaseUrl}${path}`);
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  if (env.tmdbAccessToken) {
    headers.Authorization = `Bearer ${env.tmdbAccessToken}`;
  } else if (env.tmdbApiKey) {
    url.searchParams.set('api_key', env.tmdbApiKey);
  }

  return { url: url.toString(), headers };
}

function mapMovieDto(dto: TmdbMovieDto, genresMap?: Map<number, string>): Movie {
  const genreIds = dto.genre_ids ?? dto.genres?.map((g) => g.id) ?? [];
  const genres =
    dto.genres ??
    (genresMap
      ? genreIds
          .map((id) => {
            const name = genresMap.get(id);
            return name ? { id, name } : null;
          })
          .filter((item): item is Genre => item !== null)
      : undefined);

  return {
    id: dto.id,
    title: dto.title || dto.original_title || 'Untitled Movie',
    overview: dto.overview?.trim() || 'No description available for this movie.',
    posterPath: dto.poster_path ?? null,
    backdropPath: dto.backdrop_path ?? null,
    releaseDate: dto.release_date ?? '',
    voteAverage: dto.vote_average ?? 0,
    voteCount: dto.vote_count ?? 0,
    genreIds,
    genres,
  };
}

export const movieService = {
  isUsingMockFallback(): boolean {
    return !env.hasTmdbCredentials;
  },

  invalidateFeedCache(feed?: MovieFeedType): void {
    if (!feed) {
      feedPageCache.clear();
      return;
    }
    for (const key of feedPageCache.keys()) {
      if (key.startsWith(`${feed}:`)) {
        feedPageCache.delete(key);
      }
    }
  },

  async getGenresMap(signal?: AbortSignal): Promise<Map<number, string>> {
    const cached = getCached(genresCache);
    if (cached) {
      return cached;
    }

    if (!env.hasTmdbCredentials) {
      return new Map<number, string>();
    }

    const { url, headers } = buildTmdbRequest('/genre/movie/list', { language: 'en-US' });
    const data = await fetchJson<TmdbGenresResponse>(url, { headers, signal });
    const map = new Map(data.genres.map((g) => [g.id, g.name]));
    genresCache = buildCacheEntry(map);
    return map;
  },

  async getMovies(
    feed: MovieFeedType,
    page = 1,
    options?: { signal?: AbortSignal; forceRefresh?: boolean },
  ): Promise<PaginatedMoviesResult> {
    const cacheKey = `${feed}:${page}`;

    if (options?.forceRefresh && page === 1) {
      this.invalidateFeedCache(feed);
    }

    if (!options?.forceRefresh) {
      const cached = getCached(feedPageCache.get(cacheKey));
      if (cached) {
        return cached;
      }
    }

    if (!env.hasTmdbCredentials) {
      const mockPage = getMockMoviesPage(feed, page);
      const result: PaginatedMoviesResult = {
        ...mockPage,
        source: 'mock',
      };
      feedPageCache.set(cacheKey, buildCacheEntry(result));
      return result;
    }

    const endpoint = feed === 'trending' ? '/trending/movie/week' : '/movie/popular';
    const { url, headers } = buildTmdbRequest(endpoint, {
      language: 'en-US',
      page: String(page),
    });

    const [moviesResponse, genresMap] = await Promise.all([
      fetchJson<TmdbPagedResponse>(url, { headers, signal: options?.signal }),
      this.getGenresMap(options?.signal).catch(() => new Map<number, string>()),
    ]);

    const result: PaginatedMoviesResult = {
      movies: moviesResponse.results.map((dto) => mapMovieDto(dto, genresMap)),
      page: moviesResponse.page || page,
      totalPages: Math.min(moviesResponse.total_pages || 1, 500),
      source: 'tmdb',
    };

    feedPageCache.set(cacheKey, buildCacheEntry(result));
    return result;
  },

  async getMovieDetails(movieId: number, signal?: AbortSignal): Promise<MovieDetails> {
    const cached = getCached(movieDetailsCache.get(movieId));
    if (cached) {
      return cached;
    }

    if (!env.hasTmdbCredentials) {
      const mockDetails = getMockMovieDetails(movieId);
      if (!mockDetails) {
        throw new Error('Movie details not found in demo catalog.');
      }
      movieDetailsCache.set(movieId, buildCacheEntry(mockDetails));
      return mockDetails;
    }

    const { url, headers } = buildTmdbRequest(`/movie/${movieId}`, { language: 'en-US' });
    const dto = await fetchJson<TmdbMovieDto>(url, { headers, signal });
    const base = mapMovieDto(dto);

    const details: MovieDetails = {
      ...base,
      genres: dto.genres ?? base.genres ?? [],
      runtime: dto.runtime ?? null,
      tagline: dto.tagline?.trim() ?? '',
      status: dto.status ?? '',
    };

    movieDetailsCache.set(movieId, buildCacheEntry(details));
    return details;
  },
};
