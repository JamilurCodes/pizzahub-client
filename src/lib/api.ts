export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

type ErrorPayload = {
  message?: string;
  details?: unknown;
};

export async function readResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => null)) as
    | (ErrorPayload & T)
    | null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message ?? "Something went wrong. Please try again.",
      payload?.details,
    );
  }

  return payload as T;
}

/** Use this for public endpoints that must work before a visitor signs in. */
export async function publicApiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: new Headers(init.headers),
    cache: init.cache ?? "no-store",
  });

  return readResponse<T>(response);
}

/**
 * Better Auth keeps the session in an httpOnly cookie. The JWT plugin mints a
 * separate short-lived token for the Express API.
 */
export async function getApiToken(): Promise<string> {
  const response = await fetch("/api/auth/token", {
    cache: "no-store",
    credentials: "same-origin",
  });

  if (!response.ok) {
    throw new ApiError(401, "Your session has expired. Please sign in again.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { token?: string }
    | null;

  if (!payload?.token) {
    throw new ApiError(401, "Your session has expired. Please sign in again.");
  }

  return payload.token;
}

/** Use this for Express endpoints protected by Better Auth JWT verification. */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await getApiToken();
  const headers = new Headers(init.headers);
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;

  if (init.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  return readResponse<T>(response);
}
