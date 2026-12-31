// src/api/apiFetch.ts
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export type ApiError = {
  status: number;
  code: string;
  message: string;
};

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T | null> {
  const url = `${API_URL}${path}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // handle 204 No Content
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const detail = data?.detail;
    const error: ApiError = {
      status: response.status,
      code: typeof detail?.code === "string" ? detail.code : "UNKNOWN_ERROR",
      message:
        typeof detail?.message === "string"
          ? detail.message
          : "Something went wrong.",
    };
    throw error;
  }

  return data as T;
}