import { getSessionToken } from './session';

const BASE_URL = process.env.BACKEND_API_URL ?? 'http://localhost:3000/api/v1';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

interface ApiFetchOptions extends RequestInit {
  /** Skip attaching the session cookie's JWT - only for /auth/* and public endpoints. */
  skipAuth?: boolean;
}

/**
 * Server-only fetch wrapper. Every admin page is a Server Component that
 * calls the NestJS backend directly with the JWT pulled from the httpOnly
 * session cookie - the browser never sees the token.
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { skipAuth, headers, ...rest } = options;
  const token = skipAuth ? undefined : getSessionToken();

  const response = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ message: response.statusText }));
    throw new ApiError(body.message ?? 'Request failed', response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
