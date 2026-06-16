import { clearStoredSession, getAccessToken } from "@/lib/auth-storage";

type Primitive = string | number | boolean | null | undefined;
type QueryValue = Primitive | Primitive[];
const DEFAULT_API_BASE_URL = "https://gpassapi.techelecon.in";

export interface ApiRequestOptions extends Omit<RequestInit, "body" | "headers"> {
  auth?: boolean;
  body?: BodyInit | object | unknown[] | null;
  headers?: HeadersInit;
  params?: Record<string, QueryValue>;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || DEFAULT_API_BASE_URL;
}

function buildUrl(path: string, params?: Record<string, QueryValue>) {
  const normalizedPath = /^https?:\/\//i.test(path)
    ? path
    : `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

  const fallbackBase =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const url = new URL(normalizedPath, fallbackBase);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (Array.isArray(value)) {
        value
          .filter((item) => item !== undefined && item !== null)
          .forEach((item) => url.searchParams.append(key, String(item)));
        continue;
      }

      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

function isFormData(body: unknown): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

function isBlob(body: unknown): body is Blob {
  return typeof Blob !== "undefined" && body instanceof Blob;
}

function isSearchParams(body: unknown): body is URLSearchParams {
  return typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams;
}

function isJsonBody(body: ApiRequestOptions["body"]) {
  if (body == null) {
    return false;
  }

  if (typeof body === "string") {
    return false;
  }

  return !isFormData(body) && !isBlob(body) && !isSearchParams(body) && !(body instanceof ArrayBuffer);
}

async function parseResponse(response: Response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text || null;
}

function getErrorMessage(data: unknown, fallbackMessage: string) {
  if (data && typeof data === "object") {
    const message = "message" in data ? data.message : null;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  return fallbackMessage;
}

export async function apiClient<T>(path: string, options: ApiRequestOptions = {}) {
  const {
    auth = true,
    body,
    params,
    headers,
    ...requestInit
  } = options;

  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");

  if (auth) {
    const token = getAccessToken();
    if (token) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  let requestBody: BodyInit | null | undefined = body as BodyInit | null | undefined;
  if (isJsonBody(body)) {
    requestHeaders.set("Content-Type", "application/json");
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(buildUrl(path, params), {
    ...requestInit,
    body: requestBody,
    headers: requestHeaders,
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    if (response.status === 401) {
      clearStoredSession();
    }

    throw new ApiError(
      getErrorMessage(data, "Something went wrong while talking to the server."),
      response.status,
      data,
    );
  }

  return data as T;
}
