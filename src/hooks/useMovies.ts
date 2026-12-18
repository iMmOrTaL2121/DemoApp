import { useCallback, useEffect, useRef, useState } from 'react';
import { movieService } from '../services/movieService';
import type { Movie, MovieFeedType } from '../types/movie';

interface UseMoviesResult {
  movies: Movie[];
  isLoading: boolean;
  isRefreshing: boolean;
  isLoadingMore: boolean;
  error: string | null;
  loadMoreError: string | null;
  hasMore: boolean;
  isMockFallback: boolean;
  refresh: () => void;
  loadMore: () => void;
}

function mergeUniqueMovies(existing: Movie[], incoming: Movie[]): Movie[] {
  const seen = new Set(existing.map((m) => m.id));
  const merged = [...existing];
  for (const movie of incoming) {
    if (!seen.has(movie.id)) {
      seen.add(movie.id);
      merged.push(movie);
    }
  }
  return merged;
}

export function useMovies(feed: MovieFeedType): UseMoviesResult {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [isMockFallback, setIsMockFallback] = useState(() =>
    movieService.isUsingMockFallback(),
  );

  const activeRequestRef = useRef<AbortController | null>(null);
  const isFetchingMoreRef = useRef(false);
  const hasMoviesRef = useRef(false);
  hasMoviesRef.current = movies.length > 0;

  const loadInitial = useCallback(
    (forceRefresh: boolean) => {
      activeRequestRef.current?.abort();
      const controller = new AbortController();
      activeRequestRef.current = controller;
      isFetchingMoreRef.current = false;

      if (forceRefresh && hasMoviesRef.current) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);
      setLoadMoreError(null);
      setIsLoadingMore(false);

      movieService
        .getMovies(feed, 1, { signal: controller.signal, forceRefresh })
        .then((result) => {
          if (controller.signal.aborted) {
            return;
          }
          setMovies(result.movies);
          setPage(result.page);
          setTotalPages(result.totalPages);
          setIsMockFallback(result.source === 'mock');
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) {
            return;
          }
          const message =
            err instanceof Error ? err.message : 'Unable to load movies right now.';
          setError(message);
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsLoading(false);
            setIsRefreshing(false);
          }
        });
    },
    [feed],
  );

  useEffect(() => {
    loadInitial(false);
    return () => {
      activeRequestRef.current?.abort();
    };
  }, [loadInitial]);

  const refresh = useCallback(() => {
    loadInitial(true);
  }, [loadInitial]);

  const hasMore = page < totalPages;

  const loadMore = useCallback(() => {
    if (isLoading || isRefreshing || isFetchingMoreRef.current || page >= totalPages) {
      return;
    }

    const nextPage = page + 1;
    const controller = new AbortController();
    activeRequestRef.current = controller;
    isFetchingMoreRef.current = true;
    setIsLoadingMore(true);
    setLoadMoreError(null);

    movieService
      .getMovies(feed, nextPage, { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) {
          return;
        }
        setMovies((prev) => mergeUniqueMovies(prev, result.movies));
        setPage(result.page);
        setTotalPages(result.totalPages);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          err instanceof Error ? err.message : 'Failed to load more movies.';
        setLoadMoreError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          isFetchingMoreRef.current = false;
          setIsLoadingMore(false);
        }
      });
  }, [feed, isLoading, isRefreshing, page, totalPages]);

  return {
    movies,
    isLoading,
    isRefreshing,
    isLoadingMore,
    error,
    loadMoreError,
    hasMore,
    isMockFallback,
    refresh,
    loadMore,
  };
}
