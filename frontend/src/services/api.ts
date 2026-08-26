import axios from "axios";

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

export async function shortenUrl(payload: ShortenPayload): Promise<ShortenResponse> {
  const { data } = await api.post<ShortenResponse>("/shorten", payload);
  return data;
}

export async function fetchLinks(): Promise<LinkSummary[]> {
  const { data } = await api.get<LinkSummary[]>("/api/links");
  return data;
}

export async function fetchLinkStats(slug: string): Promise<LinkStats> {
  const { data } = await api.get<LinkStats>(`/api/links/${slug}/stats`);
  return data;
}
