import { useEffect } from 'react';
import { Calendar, Clock, Film, Star, X } from 'lucide-react';
import { useMovieDetails } from '../../hooks/useMovieDetails';
import type { Movie } from '../../types/movie';
import {
  formatRating,
  formatReleaseDate,
  formatRuntime,
  getMovieBackdropUrl,
  getMoviePosterUrl,
} from '../../utils/formatters';

interface MovieDetailModalProps {
  movie: Movie | null;
  highQualityPosters: boolean;
  onClose: () => void;
}

export function MovieDetailModal({
  movie,
  highQualityPosters,
  onClose,
}: MovieDetailModalProps) {
  const { details, isLoading: isLoadingDetails, error: detailsError } = useMovieDetails(
    movie?.id ?? null,
  );

  useEffect(() => {
    if (!movie) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [movie, onClose]);

  if (!movie) {
    return null;
  }

  const activeMovie = details ?? movie;
  const posterUrl = getMoviePosterUrl(activeMovie, highQualityPosters);
  const backdropUrl = getMovieBackdropUrl(activeMovie);
  const genres = activeMovie.genres ?? [];
  const runtimeLabel = details ? formatRuntime(details.runtime) : null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
      onClick={onClose}
    >
      <div className="modal-sheet" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close movie details"
        >
          <X size={20} />
        </button>

        <div className="modal-hero">
          {backdropUrl ? (
            <img
              src={backdropUrl}
              alt=""
              className="modal-backdrop-img"
              aria-hidden="true"
            />
          ) : null}
          <div className="modal-hero-gradient" />
        </div>

        <div className="modal-body">
          <div className="modal-header-row">
            {posterUrl ? (
              <img
                src={posterUrl}
                alt={`${activeMovie.title} poster`}
                className="modal-poster"
              />
            ) : (
              <div className="modal-poster movie-poster-fallback">
                <Film size={28} />
              </div>
            )}

            <div className="modal-title-group">
              <h2 id="movie-modal-title" className="modal-title">
                {activeMovie.title}
              </h2>
              <div className="modal-meta-row">
                <span className="meta-pill">
                  <Star size={14} fill="var(--rating-star)" color="var(--rating-star)" />
                  {formatRating(activeMovie.voteAverage)} / 10
                </span>
                <span className="meta-pill">
                  <Calendar size={14} />
                  {formatReleaseDate(activeMovie.releaseDate)}
                </span>
                {runtimeLabel && (
                  <span className="meta-pill">
                    <Clock size={14} />
                    {runtimeLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          {genres.length > 0 && (
            <div className="genre-list" aria-label="Genres">
              {genres.map((genre) => (
                <span key={genre.id} className="genre-chip">
                  {genre.name}
                </span>
              ))}
            </div>
          )}

          {details?.tagline && (
            <p className="page-subtitle" style={{ marginBottom: '12px', fontStyle: 'italic' }}>
              “{details.tagline}”
            </p>
          )}

          <h3 className="modal-section-label">Overview</h3>
          <p className="modal-overview">{activeMovie.overview}</p>

          {isLoadingDetails && (
            <p className="page-subtitle">Fetching full movie details...</p>
          )}
          {!isLoadingDetails && detailsError && (
            <p className="page-subtitle">Showing cached summary ({detailsError})</p>
          )}
        </div>
      </div>
    </div>
  );
}
