import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, Info, RefreshCw, Search, WifiOff, X } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { MovieCard } from '../components/movies/MovieCard';
import { useSettings } from '../context/ThemeContext';
import { useMovies } from '../hooks/useMovies';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import type { Movie, MovieFeedType } from '../types/movie';

interface HomePageProps {
  onSelectMovie: (movie: Movie) => void;
}

export function HomePage({ onSelectMovie }: HomePageProps) {
  const { settings } = useSettings();
  const isOnline = useNetworkStatus();
  const [feed, setFeed] = useState<MovieFeedType>(settings.defaultFeed);
  const [searchQuery, setSearchQuery] = useState('');
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const wasOfflineRef = useRef(!isOnline);

  useEffect(() => {
    setFeed(settings.defaultFeed);
  }, [settings.defaultFeed]);

  const {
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
  } = useMovies(feed);

  // Recover automatically when connectivity is restored after a failure.
  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
      return;
    }

    if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      if (error) {
        refresh();
      } else if (loadMoreError) {
        loadMore();
      }
    }
  }, [error, isOnline, loadMore, loadMoreError, refresh]);

  const { pullDistance, isReadyToRefresh, touchHandlers } = usePullToRefresh({
    isDisabled: isLoading || isRefreshing,
    onRefresh: refresh,
  });

  const filteredMovies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return movies;
    }
    return movies.filter((movie) => movie.title.toLowerCase().includes(query));
  }, [movies, searchQuery]);

  const supportsIntersectionObserver =
    typeof window !== 'undefined' && 'IntersectionObserver' in window;

  // Trigger infinite scroll when approaching bottom and not filtering locally.
  useEffect(() => {
    const target = sentinelRef.current;
    if (
      !supportsIntersectionObserver ||
      !target ||
      !hasMore ||
      isLoading ||
      isLoadingMore ||
      loadMoreError ||
      searchQuery.trim()
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [
    hasMore,
    isLoading,
    isLoadingMore,
    loadMore,
    loadMoreError,
    searchQuery,
    supportsIntersectionObserver,
  ]);

  return (
    <section aria-label="Home movies feed" {...touchHandlers}>
      {(pullDistance > 0 || isRefreshing) && (
        <div
          className="pull-refresh-banner"
          style={
            isRefreshing
              ? undefined
              : { height: `${Math.max(36, pullDistance)}px` }
          }
          aria-live="polite"
        >
          {isRefreshing ? (
            <>
              <RefreshCw size={15} className="spin" />
              <span>Refreshing movies...</span>
            </>
          ) : (
            <>
              <ArrowDown
                size={15}
                style={{
                  transform: isReadyToRefresh ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.15s ease',
                }}
              />
              <span>{isReadyToRefresh ? 'Release to refresh' : 'Pull down to refresh'}</span>
            </>
          )}
        </div>
      )}

      <header className="page-header">
        <div>
          <h1 className="page-title">Discover</h1>
          <p className="page-subtitle">
            {feed === 'trending' ? 'Trending this week' : 'Most popular right now'}
          </p>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={refresh}
          disabled={isLoading || isRefreshing}
          aria-label="Refresh movies"
          title="Refresh movies"
        >
          <RefreshCw size={18} className={isLoading || isRefreshing ? 'spin' : ''} />
        </button>
      </header>

      {!isOnline && (
        <div className="offline-banner" role="status" aria-live="polite">
          <WifiOff size={16} aria-hidden="true" />
          <span>You appear to be offline. Cached movies remain available.</span>
        </div>
      )}

      {isMockFallback && (
        <div className="info-banner" role="note">
          <Info size={16} className="info-banner-icon" aria-hidden="true" />
          <span>
            Showing offline demo catalog. Add TMDB credentials in <code>.env</code> for live
            movies.
          </span>
        </div>
      )}

      <div className="controls-stack">
        <div className="segmented-control" role="tablist" aria-label="Movie categories">
          <button
            type="button"
            role="tab"
            aria-selected={feed === 'trending'}
            className={`segmented-btn ${feed === 'trending' ? 'active' : ''}`}
            onClick={() => setFeed('trending')}
          >
            Trending
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={feed === 'popular'}
            className={`segmented-btn ${feed === 'popular' ? 'active' : ''}`}
            onClick={() => setFeed('popular')}
          >
            Popular
          </button>
        </div>

        <div className="search-box">
          <Search size={17} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Filter loaded movies by title..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Filter movies by title"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <LoadingState variant="grid" />
      ) : error ? (
        <ErrorState title="Unable to load movies" message={error} onRetry={refresh} />
      ) : movies.length === 0 ? (
        <EmptyState
          title="No movies available"
          message="The movie feed returned no results. Try refreshing or switching tabs."
          actionLabel="Refresh"
          onAction={refresh}
        />
      ) : filteredMovies.length === 0 ? (
        <EmptyState
          title="No matching movies"
          message={`No movies matched "${searchQuery.trim()}".`}
          actionLabel="Clear Filter"
          onAction={() => setSearchQuery('')}
        />
      ) : (
        <>
          <div className="movies-grid">
            {filteredMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                highQualityPosters={settings.highQualityPosters}
                onSelect={onSelectMovie}
              />
            ))}
          </div>

          <div ref={sentinelRef} className="feed-footer">
            {isLoadingMore && (
              <div className="feed-loading-more" role="status">
                <RefreshCw size={16} className="spin" />
                <span>Loading more movies...</span>
              </div>
            )}

            {loadMoreError && (
              <div className="feed-error-row" role="alert">
                <span>{loadMoreError}</span>
                <button type="button" className="btn btn-secondary" onClick={loadMore}>
                  Retry
                </button>
              </div>
            )}

            {!supportsIntersectionObserver &&
              !isLoadingMore &&
              !loadMoreError &&
              hasMore &&
              !searchQuery.trim() && (
                <button type="button" className="btn btn-secondary" onClick={loadMore}>
                  Load More Movies
                </button>
              )}

            {!hasMore && movies.length > 0 && (
              <p className="feed-end-text">You’ve reached the end of this list.</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
