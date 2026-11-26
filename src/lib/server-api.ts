import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { API_URL, ApiError, readResponse } from "@/lib/api";

/**
 * Server Components cannot use the browser-only `/api/auth/token` fetch in
 * `api.ts`. Better Auth can mint the same JWT directly from the incoming
 * request headers, so dashboards can fetch protected API data on the server.
 */
export async function getServerApiToken() {
  const { token } = await auth.api.getToken({ headers: await headers() });

  if (!token) {
    throw new ApiError(401, "Your session has expired. Please sign in again.");
  }

  return token;
}

export async function serverApiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await getServerApiToken();
  const requestHeaders = new Headers(init.headers);
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;

  if (init.body && !isFormData && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  requestHeaders.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: requestHeaders,
    cache: "no-store",
  });

  return readResponse<T>(response);
}
