import { site } from "./site";

const ACCESS_KEY = "oyunkose:admin:access";
const REFRESH_KEY = "oyunkose:admin:refresh";

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  lastLoginAt: string | null;
};

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: AdminUser;
};

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_KEY);
}

export function clearAdminSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
}

export function hasAdminSession() {
  if (typeof window === "undefined") return false;
  return Boolean(
    window.localStorage.getItem(ACCESS_KEY) || window.localStorage.getItem(REFRESH_KEY),
  );
}

function storeSession(tokens: { accessToken: string; refreshToken?: string }) {
  window.localStorage.setItem(ACCESS_KEY, tokens.accessToken);
  if (tokens.refreshToken) {
    window.localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
  }
}

async function refreshAccessToken() {
  const refreshToken = window.localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return null;

  const response = await fetch(`${site.apiUrl}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    clearAdminSession();
    return null;
  }

  const data = (await response.json()) as { accessToken: string };
  storeSession({ accessToken: data.accessToken });
  return data.accessToken;
}

export async function loginAdmin(email: string, password: string) {
  const response = await fetch(`${site.apiUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = (await response.json()) as LoginResponse & {
    message?: string;
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.message ?? "Giriş yapılamadı");
  }

  storeSession({ accessToken: data.accessToken, refreshToken: data.refreshToken });
  return data.user;
}

export async function adminFetch<T>(
  path: string,
  init: RequestInit = {},
  retry = true,
): Promise<T> {
  const token = getAccessToken();
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }
  if (token) headers.set("authorization", `Bearer ${token}`);

  const response = await fetch(`${site.apiUrl}/api/v1${path}`, {
    ...init,
    headers,
  });

  if (response.status === 401 && retry) {
    const nextToken = await refreshAccessToken();
    if (nextToken) return adminFetch<T>(path, init, false);
  }

  if (!response.ok) {
    let message = `İstek başarısız (${response.status})`;
    try {
      const data = (await response.json()) as { message?: string };
      if (data.message) message = data.message;
    } catch {
      // keep the status message
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function getCurrentAdmin() {
  const data = await adminFetch<{ user: AdminUser }>("/auth/me");
  return data.user;
}

export function formatNumber(value: number) {
  return value.toLocaleString("tr-TR");
}

export function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value: string | Date) {
  return new Date(value).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
