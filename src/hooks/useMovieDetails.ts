import { useEffect, useState } from 'react';
import { movieService } from '../services/movieService';
import type { MovieDetails } from '../types/movie';

interface UseMovieDetailsResult {
  details: MovieDetails | null;
  isLoading: boolean;
  error: string | null;
}

export function useMovieDetails(movieId: number | null): UseMovieDetailsResult {
  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (movieId === null) {
      setDetails(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setDetails(null);
    setIsLoading(true);
    setError(null);

    movieService
      .getMovieDetails(movieId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setDetails(data);
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          const message =
            err instanceof Error ? err.message : 'Could not fetch extended details.';
          setError(message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [movieId]);

  return { details, isLoading, error };
}
