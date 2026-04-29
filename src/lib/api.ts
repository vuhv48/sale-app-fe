import { getAuthHeader } from "@/lib/auth";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type ApiFetchOptions = RequestInit & {
  path: string;
};

function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export async function apiFetch<T>({
  path,
  headers,
  ...init
}: ApiFetchOptions): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `API request failed (${response.status} ${response.statusText}): ${errorText}`,
    );
  }

  return (await response.json()) as T;
}

export async function checkBackendConnection(): Promise<{
  ok: boolean;
  message: string;
}> {
  try {
    await fetch(buildApiUrl("/actuator/health"), { cache: "no-store" });
    return {
      ok: true,
      message: `Connected to ${API_BASE_URL}`,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown connection error";
    return {
      ok: false,
      message: `Cannot reach ${API_BASE_URL}: ${errorMessage}`,
    };
  }
}

export type LoginPayload = {
  username: string;
  password: string;
};

export type RegisterPayload = {
  username: string;
  password: string;
  email?: string;
};

export type LoginResponse = {
  accessToken?: string;
  token?: string;
  [key: string]: unknown;
};

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  return apiFetch<LoginResponse>({
    path: "/api/auth/login",
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function register(payload: RegisterPayload): Promise<LoginResponse> {
  return apiFetch<LoginResponse>({
    path: "/api/auth/register",
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  const authHeader = getAuthHeader();
  if (!authHeader) {
    throw new Error("You are not logged in");
  }

  const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authHeader,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Change password failed (${response.status} ${response.statusText}): ${errorText}`,
    );
  }
}

export { API_BASE_URL };
