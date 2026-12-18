import { memo, useEffect, useState } from 'react';
import { Calendar, Film, Star } from 'lucide-react';
import type { Movie } from '../../types/movie';
import { formatRating, formatReleaseDate, getMoviePosterUrl } from '../../utils/formatters';

interface MovieCardProps {
  movie: Movie;
  highQualityPosters: boolean;
  onSelect: (movie: Movie) => void;
}

export const MovieCard = memo(function MovieCard({
  movie,
  highQualityPosters,
  onSelect,
}: MovieCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const posterUrl = getMoviePosterUrl(movie, highQualityPosters);
  const ratingText = formatRating(movie.voteAverage);

  useEffect(() => {
    setImageFailed(false);
  }, [posterUrl]);

  return (
    <button
      type="button"
      className="movie-card"
      onClick={() => onSelect(movie)}
      aria-label={`View details for ${movie.title}`}
    >
      <div className="movie-poster-wrap">
        {posterUrl && !imageFailed ? (
          <img
            src={posterUrl}
            alt={`${movie.title} poster`}
            className="movie-poster"
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="movie-poster-fallback">
            <Film size={28} />
            <span>No poster</span>
          </div>
        )}

        <span className="rating-badge" aria-label={`Rating ${ratingText}`}>
          <Star size={12} fill="var(--rating-star)" color="var(--rating-star)" />
          {ratingText}
        </span>
      </div>

      <div className="movie-card-body">
        <h3 className="movie-card-title">{movie.title}</h3>
        <p className="movie-card-date">
          <Calendar size={12} aria-hidden="true" />
          <span>{formatReleaseDate(movie.releaseDate)}</span>
        </p>
      </div>
    </button>
  );
});
