export class HttpError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { status_message?: string; message?: string };
      if (body.status_message) {
        detail = body.status_message;
      } else if (body.message) {
        detail = body.message;
      }
    } catch {
      // Fall back to HTTP status text when response body is not JSON.
      if (response.statusText) {
        detail = `${response.status} ${response.statusText}`;
      }
    }
    throw new HttpError(detail, response.status);
  }

  return (await response.json()) as T;
}
