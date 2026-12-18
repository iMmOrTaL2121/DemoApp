import { useCallback, useEffect, useState } from 'react';
import { movieService } from '../services/movieService';
import type { Movie, MovieFeedType } from '../types/movie';

interface UseMoviesResult {
  movies: Movie[];
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

export function useMovies(feed: MovieFeedType): UseMoviesResult {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const reload = useCallback(() => {
    setRefreshTick((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    movieService
      .getMovies(feed, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) {
          setMovies(items);
        }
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
        }
      });

    return () => {
      controller.abort();
    };
  }, [feed, refreshTick]);

  return { movies, isLoading, error, reload };
}
