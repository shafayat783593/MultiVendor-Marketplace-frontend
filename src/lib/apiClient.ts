/**
 * Lightweight API client using native fetch.
 *
 * - Reads the API base from env and sends cookies on every request so HttpOnly
 *   auth/session cookies are forwarded to the backend (`credentials: "include"`).
 * - Normalizes backend errors into a readable `Error` carrying the server message
 *   and HTTP status, so callers can show a clean sonner toast.
 */
const baseURL =
  typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')
    : '';

export interface ApiFetchOptions {
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  headers?: Record<string, string>;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
}

/** Error thrown by apiFetch; carries a normalized message + status. */
export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/** Extract a human-readable message from an error or backend body. */
export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (error instanceof ApiError && error.message) {
    return error.message;
  }
  const err = error as {
    data?: { message?: string | string[] };
    message?: string;
  };
  const msg = err?.data?.message;
  if (Array.isArray(msg)) return msg.join(', ');
  if (typeof msg === 'string' && msg.length > 0) return msg;
  if (typeof err?.message === 'string' && err.message.length > 0) {
    if (/^(fetch failed|network|Failed to fetch)/i.test(err.message)) return fallback;
    return err.message;
  }
  return fallback;
}

/** HTTP status from an ApiError (401/403/404 gates). */
export function getApiErrorStatus(error: unknown): number | undefined {
  if (error instanceof ApiError) return error.status;
  const err = error as { status?: number; response?: { status?: number } };
  return err?.status ?? err?.response?.status;
}

const NO_REFRESH = ['/auth/login', '/auth/register', '/auth/logout', '/auth/refresh-token'];

let refreshing: Promise<boolean> | null = null;

/** Parallel 401s share one refresh call. */
function refreshSession() {
  refreshing ??= fetch(`${baseURL}/api/v1/auth/refresh-token`, {
    method: 'POST',
    credentials: 'include',
  })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** Upload files to Cloudinary through the API. */
export async function uploadFiles(files: File[], folder: string) {
  const body = new FormData();
  for (const file of files) body.append('files', file);
  const send = () =>
    fetch(`${baseURL}/api/v1/uploads?folder=${folder}`, {
      method: 'POST',
      body,
      credentials: 'include',
    });
  let res = await send();
  if (res.status === 401 && (await refreshSession())) res = await send();
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(json?.message ?? 'Upload failed', res.status);
  return json.data as { url: string; publicId: string; name: string }[];
}

export const API_BASE = baseURL;

export async function apiFetch<T>(endpoint: string, options: ApiFetchOptions = {}): Promise<T> {
  const { query, body, headers: extraHeaders, method } = options;

  let url = `${baseURL}${endpoint}`;
  if (query) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    }
    const qs = searchParams.toString();
    if (qs) {
      url += `${url.includes('?') ? '&' : '?'}${qs}`;
    }
  }

  const isGet = !method || method === 'GET';

  const send = () =>
    fetch(url, {
      method: isGet ? 'GET' : method,
      headers: {
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
      ...(!isGet && body !== undefined ? { body: JSON.stringify(body) } : {}),
      credentials: 'include',
      cache: 'no-store',
    });

  let res: Response;
  try {
    res = await send();
    // The access token lives 15 minutes: renew it once and replay the request.
    if (
      res.status === 401 &&
      !NO_REFRESH.some((path) => endpoint.endsWith(path)) &&
      (await refreshSession())
    ) {
      res = await send();
    }
  } catch (cause) {
    throw new ApiError(
      cause instanceof Error && /fetch failed|network/i.test(cause.message)
        ? 'Network error — please check your connection'
        : 'Failed to reach the server',
      0,
    );
  }

  const contentType = res.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload: unknown = isJson ? await res.json().catch(() => null) : await res.text();

  if (!res.ok) {
    const env = payload as { message?: string | string[]; error?: string } | null;
    const raw = env?.message;
    const message = Array.isArray(raw)
      ? raw.join(', ')
      : typeof raw === 'string' && raw.length > 0
        ? raw
        : env?.error && typeof env.error === 'string'
          ? env.error
          : `Request failed (${res.status})`;
    throw new ApiError(message, res.status, payload);
  }

  return payload as T;
}
