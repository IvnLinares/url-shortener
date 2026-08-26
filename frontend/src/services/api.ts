import axios from "axios";

export const STATIC_MODE = import.meta.env.VITE_STATIC_MODE === "true";
export const REPO_URL = "https://github.com/IvnLinares/url-shortener";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const api = axios.create({ baseURL: API_URL });

export interface ShortenPayload {
  url: string;
  custom_slug?: string | null;
  expires_at?: string | null;
}

export interface ShortenResponse {
  slug: string;
  short_url: string;
  original_url: string;
  expires_at: string | null;
}

export interface LinkSummary {
  slug: string;
  short_url: string;
  original_url: string;
  created_at: string;
  expires_at: string | null;
  click_count: number;
}

export interface LinkStats {
  slug: string;
  original_url: string;
  created_at: string;
  total_clicks: number;
  clicks_by_day: Record<string, number>;
  top_referrers: [string, number][];
  devices: Record<string, number>;
  browsers: Record<string, number>;
  countries: Record<string, number>;
}

interface StaticLink {
  slug: string;
  original_url: string;
  created_at: string;
  expires_at: string | null;
  click_count: number;
}

/** Builds the GitHub Issue Form URL used to request a new short link in static (GitHub Pages) mode. */
export function buildIssueUrl(url: string, customSlug?: string, expiresInDays?: number): string {
  const params = new URLSearchParams({
    template: "new-link.yml",
    title: "[link] " + url,
    url,
  });
  if (customSlug) params.set("slug", customSlug);
  if (expiresInDays) params.set("expires_in_days", String(expiresInDays));
  return `${REPO_URL}/issues/new?${params.toString()}`;
}

/** Builds the GitHub Issue Form URL used to request deleting a short link in static (GitHub Pages) mode. */
export function buildDeleteIssueUrl(slug: string): string {
  const params = new URLSearchParams({
    template: "delete-link.yml",
    title: "[delete] " + slug,
    slug,
  });
  return `${REPO_URL}/issues/new?${params.toString()}`;
}

export async function shortenUrl(payload: ShortenPayload): Promise<ShortenResponse> {
  if (STATIC_MODE) {
    throw new Error("shortenUrl() is not available in static mode, use buildIssueUrl() instead");
  }
  const { data } = await api.post<ShortenResponse>("/shorten", payload);
  return data;
}

export async function fetchLinks(): Promise<LinkSummary[]> {
  if (STATIC_MODE) {
    const base = import.meta.env.BASE_URL;
    const { data } = await axios.get<StaticLink[]>(`${base}data/links.json`, {
      params: { t: Date.now() },
    });
    return data
      .slice()
      .reverse()
      .map((link) => ({
        slug: link.slug,
        short_url: `${window.location.origin}${base}${link.slug}/`,
        original_url: link.original_url,
        created_at: link.created_at,
        expires_at: link.expires_at,
        click_count: link.click_count,
      }));
  }
  const { data } = await api.get<LinkSummary[]>("/api/links");
  return data;
}

export async function fetchLinkStats(slug: string): Promise<LinkStats> {
  if (STATIC_MODE) {
    throw new Error("fetchLinkStats() is not available in static mode");
  }
  const { data } = await api.get<LinkStats>(`/api/links/${slug}/stats`);
  return data;
}
