import type {
  Agenda,
  AuthUser,
  Berita,
  FieldErrors,
  Layanan,
  PaginatedResponse,
  Pengurus,
  PesanMasuk,
  Profil,
  TautanTerkait,
  TokenResponse,
} from "../types/api";

const RAW_API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.trim();

export const API_BASE_URL = (RAW_API_URL || "").replace(/\/+$/, "");

const ACCESS_KEY = "pku_solo_access_token";
const REFRESH_KEY = "pku_solo_refresh_token";
const USER_KEY = "pku_solo_staff_user";

export class ApiError extends Error {
  status: number;
  fieldErrors: FieldErrors;

  constructor(message: string, status: number, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getStoredTokens(): { access: string | null; refresh: string | null } {
  return {
    access: sessionStorage.getItem(ACCESS_KEY),
    refresh: sessionStorage.getItem(REFRESH_KEY),
  };
}

export function saveAuthSession(data: TokenResponse): void {
  sessionStorage.setItem(ACCESS_KEY, data.access);
  sessionStorage.setItem(REFRESH_KEY, data.refresh);
  sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

export function getStoredUser(): AuthUser | null {
  const raw = sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(USER_KEY);
}

function buildUrl(path: string): string {
  if (!API_BASE_URL) {
    throw new ApiError(
      "Konfigurasi VITE_API_URL belum diatur. Periksa berkas environment frontend.",
      0
    );
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // Respons bukan JSON
  }

  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    const obj = payload as Record<string, unknown>;
    if (typeof obj.detail === "string") {
      return new ApiError(obj.detail, response.status);
    }
    const fieldErrors: FieldErrors = {};
    for (const [key, value] of Object.entries(obj)) {
      if (Array.isArray(value)) {
        fieldErrors[key] = value.map(String);
      } else if (typeof value === "string") {
        fieldErrors[key] = [value];
      }
    }
    const firstMsg =
      Object.values(fieldErrors)[0]?.[0] ||
      "Terjadi kesalahan validasi. Periksa kembali isian formulir.";
    return new ApiError(firstMsg, response.status, fieldErrors);
  }

  if (response.status === 429) {
    return new ApiError(
      "Terlalu banyak pengiriman pesan dalam satu jam. Silakan coba lagi nanti.",
      429
    );
  }
  if (response.status === 404) {
    return new ApiError("Data yang diminta tidak ditemukan.", 404);
  }
  return new ApiError(
    `Permintaan ke server gagal dengan status ${response.status}.`,
    response.status
  );
}

async function tryRefreshAccessToken(): Promise<string | null> {
  const { refresh } = getStoredTokens();
  if (!refresh) return null;
  try {
    const res = await fetch(buildUrl("/api/auth/token/refresh/"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) {
      clearAuthSession();
      return null;
    }
    const data = (await res.json()) as { access: string };
    sessionStorage.setItem(ACCESS_KEY, data.access);
    return data.access;
  } catch {
    return null;
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = false, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);
  headers.set("Accept", "application/json");

  if (auth) {
    const { access } = getStoredTokens();
    if (access) {
      headers.set("Authorization", `Bearer ${access}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), { ...rest, headers });
  } catch {
    throw new ApiError(
      "Tidak dapat terhubung ke server API. Pastikan layanan backend sedang berjalan.",
      0
    );
  }

  if (auth && response.status === 401) {
    const newAccess = await tryRefreshAccessToken();
    if (newAccess) {
      headers.set("Authorization", `Bearer ${newAccess}`);
      response = await fetch(buildUrl(path), { ...rest, headers });
    } else {
      clearAuthSession();
    }
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

// Endpoint Publik
export function fetchProfil(): Promise<Profil> {
  return apiRequest<Profil>("/api/profil/");
}

export function fetchPengurus(): Promise<Pengurus[]> {
  return apiRequest<Pengurus[]>("/api/pengurus/");
}

export function fetchLayanan(): Promise<Layanan[]> {
  return apiRequest<Layanan[]>("/api/layanan/");
}

export function fetchLayananDetail(slug: string): Promise<Layanan> {
  return apiRequest<Layanan>(`/api/layanan/${encodeURIComponent(slug)}/`);
}

export function fetchBerita(page = 1, search = ""): Promise<PaginatedResponse<Berita>> {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (search.trim()) params.set("search", search.trim());
  const qs = params.toString();
  return apiRequest<PaginatedResponse<Berita>>(`/api/berita/${qs ? `?${qs}` : ""}`);
}

export function fetchBeritaDetail(slug: string): Promise<Berita> {
  return apiRequest<Berita>(`/api/berita/${encodeURIComponent(slug)}/`);
}

export function fetchAgenda(waktu?: "akan-datang" | "selesai"): Promise<Agenda[]> {
  const qs = waktu ? `?waktu=${encodeURIComponent(waktu)}` : "";
  return apiRequest<Agenda[]>(`/api/agenda/${qs}`);
}

export function fetchTautan(): Promise<TautanTerkait[]> {
  return apiRequest<TautanTerkait[]>("/api/tautan/");
}

export function submitPesan(payload: {
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
}): Promise<PesanMasuk> {
  return apiRequest<PesanMasuk>("/api/pesan/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

// Endpoint Autentikasi & Kelola Staf
export function loginStaff(username: string, password: string): Promise<TokenResponse> {
  return apiRequest<TokenResponse>("/api/auth/token/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
}

export function fetchStaffMe(): Promise<AuthUser> {
  return apiRequest<AuthUser>("/api/auth/me/", { auth: true });
}

export function fetchKelolaBerita(): Promise<Berita[]> {
  return apiRequest<Berita[]>("/api/kelola/berita/", { auth: true });
}

export function createKelolaBerita(formData: FormData): Promise<Berita> {
  return apiRequest<Berita>("/api/kelola/berita/", {
    method: "POST",
    body: formData,
    auth: true,
  });
}

export function updateKelolaBerita(id: number, formData: FormData): Promise<Berita> {
  return apiRequest<Berita>(`/api/kelola/berita/${id}/`, {
    method: "PATCH",
    body: formData,
    auth: true,
  });
}

export function deleteKelolaBerita(id: number): Promise<void> {
  return apiRequest<void>(`/api/kelola/berita/${id}/`, {
    method: "DELETE",
    auth: true,
  });
}

export function fetchKelolaPesan(): Promise<PesanMasuk[]> {
  return apiRequest<PesanMasuk[]>("/api/kelola/pesan/", { auth: true });
}

export function updatePesanDibaca(id: number, sudahDibaca: boolean): Promise<PesanMasuk> {
  return apiRequest<PesanMasuk>(`/api/kelola/pesan/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sudah_dibaca: sudahDibaca }),
    auth: true,
  });
}
