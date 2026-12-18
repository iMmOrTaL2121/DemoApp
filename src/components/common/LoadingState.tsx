import { RefreshCw } from 'lucide-react';

interface LoadingStateProps {
  variant?: 'grid' | 'centered';
  message?: string;
}

export function LoadingState({
  variant = 'grid',
  message = 'Loading...',
}: LoadingStateProps) {
  if (variant === 'centered') {
    return (
      <div className="state-container" role="status" aria-live="polite">
        <div className="state-icon-wrap">
          <RefreshCw size={24} className="spin" />
        </div>
        <p className="state-title">{message}</p>
      </div>
    );
  }

  return (
    <div className="movies-grid" role="status" aria-label="Loading movies">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="skeleton-card" aria-hidden="true">
          <div className="skeleton-poster" />
          <div className="skeleton-lines">
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}
