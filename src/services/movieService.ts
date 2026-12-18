import { env } from '../config/env';
import type { Genre, Movie, MovieDetails, MovieFeedType } from '../types/movie';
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
  results: TmdbMovieDto[];
}

interface TmdbGenresResponse {
  genres: Genre[];
}

let cachedGenresMap: Map<number, string> | null = null;

function buildTmdbRequest(
  path: string,
  params: Record<string, string> = {},
): { url: string; headers: HeadersInit } {
  if (!env.hasTmdbCredentials) {
    throw new Error(
      'Missing TMDB API credentials. Add VITE_TMDB_ACCESS_TOKEN or VITE_TMDB_API_KEY in a local .env file (see .env.example).',
    );
  }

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
  async getGenresMap(signal?: AbortSignal): Promise<Map<number, string>> {
    if (cachedGenresMap) {
      return cachedGenresMap;
    }
    const { url, headers } = buildTmdbRequest('/genre/movie/list', { language: 'en-US' });
    const data = await fetchJson<TmdbGenresResponse>(url, { headers, signal });
    cachedGenresMap = new Map(data.genres.map((g) => [g.id, g.name]));
    return cachedGenresMap;
  },

  async getMovies(feed: MovieFeedType, signal?: AbortSignal): Promise<Movie[]> {
    const endpoint = feed === 'trending' ? '/trending/movie/week' : '/movie/popular';
    const { url, headers } = buildTmdbRequest(endpoint, { language: 'en-US', page: '1' });

    const [moviesResponse, genresMap] = await Promise.all([
      fetchJson<TmdbPagedResponse>(url, { headers, signal }),
      this.getGenresMap(signal).catch(() => new Map<number, string>()),
    ]);

    return moviesResponse.results.map((dto) => mapMovieDto(dto, genresMap));
  },

  async getMovieDetails(movieId: number, signal?: AbortSignal): Promise<MovieDetails> {
    const { url, headers } = buildTmdbRequest(`/movie/${movieId}`, { language: 'en-US' });
    const dto = await fetchJson<TmdbMovieDto>(url, { headers, signal });
    const base = mapMovieDto(dto);

    return {
      ...base,
      genres: dto.genres ?? base.genres ?? [],
      runtime: dto.runtime ?? null,
      tagline: dto.tagline?.trim() ?? '',
      status: dto.status ?? '',
    };
  },
};
