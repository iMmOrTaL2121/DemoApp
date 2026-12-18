export type MovieFeedType = 'trending' | 'popular';

export interface Genre {
  id: number;
  name: string;
}

export interface Movie {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  voteCount: number;
  genreIds: number[];
  genres?: Genre[];
  /** Optional direct poster URL for offline/mock datasets */
  posterUrlOverride?: string | null;
  /** Optional direct backdrop URL for offline/mock datasets */
  backdropUrlOverride?: string | null;
}

export interface MovieDetails extends Movie {
  genres: Genre[];
  runtime: number | null;
  tagline: string;
  status: string;
}

export interface PaginatedMoviesResult {
  movies: Movie[];
  page: number;
  totalPages: number;
  source: 'tmdb' | 'mock';
}
