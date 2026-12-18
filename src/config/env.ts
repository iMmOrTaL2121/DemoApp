export interface AppEnvConfig {
  tmdbApiKey: string;
  tmdbAccessToken: string;
  tmdbBaseUrl: string;
  tmdbImageBaseUrl: string;
  hasTmdbCredentials: boolean;
}

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

export const env: AppEnvConfig = (() => {
  const tmdbApiKey = (import.meta.env.VITE_TMDB_API_KEY ?? '').trim();
  const tmdbAccessToken = (import.meta.env.VITE_TMDB_ACCESS_TOKEN ?? '').trim();
  const tmdbBaseUrl = trimTrailingSlash(
    (import.meta.env.VITE_TMDB_BASE_URL ?? 'https://api.themoviedb.org/3').trim(),
  );
  const tmdbImageBaseUrl = trimTrailingSlash(
    (import.meta.env.VITE_TMDB_IMAGE_BASE_URL ?? 'https://image.tmdb.org/t/p').trim(),
  );

  return {
    tmdbApiKey,
    tmdbAccessToken,
    tmdbBaseUrl,
    tmdbImageBaseUrl,
    hasTmdbCredentials: Boolean(tmdbAccessToken || tmdbApiKey),
  };
})();
