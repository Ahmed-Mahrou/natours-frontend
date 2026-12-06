import axios, { AxiosError } from "axios";
import { API_URL } from "./config";
import type { ListEnvelope, OneEnvelope } from "./types";

const TOKEN_KEY = "natourz_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// The backend returns a token in the login body and its jwt cookie is sameSite=strict,
// so a separate-origin frontend authenticates with the Bearer token. Cookies are only
// sent if VITE_WITH_CREDENTIALS=true (same-origin setups).
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: import.meta.env.VITE_WITH_CREDENTIALS === "true",
  timeout: 20000,
});

// Uploads are slower than normal calls: Cloudinary has to fetch the file and the
// server resizes it. 20s was cutting big photos off mid-upload.
export const UPLOAD_TIMEOUT = 120000;

api.interceptors.request.use((config) => {
  const t = tokenStore.get();
  if (t) config.headers.set("Authorization", `Bearer ${t}`);
  return config;
});

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  const e = err as AxiosError<{ message?: string }>;
  if (e.response) {
    const status = e.response.status;
    const msg = e.response.data?.message;
    if (status === 429)
      return new ApiError(
        "Too many requests. The API allows 100 per hour. Try again later.",
        429,
      );
    if (status === 413)
      return new ApiError(
        "That file is too large for the server. Use a photo under 4 MB.",
        413,
      );
    return new ApiError(msg || `Request failed (${status})`, status);
  }
  if (e.code === "ECONNABORTED" || e.code === "ETIMEDOUT")
    return new ApiError(
      "The server took too long to answer. Try again, or use a smaller photo.",
    );
  if (e.code === "ERR_CANCELED")
    return new ApiError("The upload was cancelled.");
  if (e.code === "ERR_NETWORK")
    return new ApiError(
      "Cannot reach the API. Check your connection, or the backend CORS settings (see README).",
    );
  return new ApiError(e.message || "Something went wrong");
}

export async function getList<T>(
  url: string,
  params?: Record<string, unknown>,
): Promise<T[]> {
  try {
    const { data } = await api.get<ListEnvelope<T>>(url, { params });
    return data.data.data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function getOne<T>(url: string): Promise<T> {
  try {
    const { data } = await api.get<OneEnvelope<T>>(url);
    return data.data.data;
  } catch (e) {
    throw toApiError(e);
  }
}

export const isForbidden = (e: unknown) =>
  e instanceof ApiError && e.status === 403;
export const isUnauthorized = (e: unknown) =>
  e instanceof ApiError && e.status === 401;
