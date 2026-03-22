declare const process: { env: Record<string, string | undefined> };

import {
  AlertEvent,
  AlertRule,
  AiMlProfile,
  AnomalyItem,
  AnalyzedArticlesResponse,
  AnalyzeQueued,
  AnalyzeSummary,
  CompareItem,
  EntityItem,
  NewsResponse,
  OverviewResponse,
  SourceReliabilityItem,
  SessionHistoryResponse,
  TopicClusterItem,
  TrendResponse,
  WatchlistItem,
} from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api";

async function parseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `API request failed with ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function fetchNews(
  query: string,
  options?: { includeTwitter?: boolean; pageSize?: number; fromDate?: string; toDate?: string },
): Promise<NewsResponse> {
  const params = new URLSearchParams({ query });
  if (options?.includeTwitter !== undefined) params.set("include_twitter", String(options.includeTwitter));
  if (options?.pageSize) params.set("page_size", String(options.pageSize));
  if (options?.fromDate) params.set("from_date", options.fromDate);
  if (options?.toDate) params.set("to_date", options.toDate);

  const res = await fetch(`${API_BASE_URL}/news?${params.toString()}`, { cache: "no-store" });
  return parseJson<NewsResponse>(res);
}

export async function runAnalysis(
  keyword: string,
  runInBackground = false,
  options?: { includeTwitter?: boolean; fromDate?: string; toDate?: string },
): Promise<AnalyzeSummary | AnalyzeQueued> {
  const res = await fetch(`${API_BASE_URL}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      keyword,
      run_in_background: runInBackground,
      include_twitter: options?.includeTwitter ?? true,
      from_date: options?.fromDate,
      to_date: options?.toDate,
    }),
  });
  return parseJson<AnalyzeSummary | AnalyzeQueued>(res);
}

export async function fetchTrends(days = 7): Promise<TrendResponse> {
  const res = await fetch(`${API_BASE_URL}/trends?days=${days}`, { cache: "no-store" });
  return parseJson<TrendResponse>(res);
}

export async function fetchHistory(): Promise<SessionHistoryResponse> {
  const res = await fetch(`${API_BASE_URL}/history`, { cache: "no-store" });
  return parseJson<SessionHistoryResponse>(res);
}

export async function fetchHistoryItem(sessionId: string): Promise<AnalyzeSummary> {
  const res = await fetch(`${API_BASE_URL}/history/${sessionId}`, { cache: "no-store" });
  return parseJson<AnalyzeSummary>(res);
}

export async function fetchSessionArticles(
  sessionId: string,
  options?: { page?: number; pageSize?: number; sentiment?: string },
): Promise<AnalyzedArticlesResponse> {
  const params = new URLSearchParams();
  params.set("page", String(options?.page ?? 1));
  params.set("page_size", String(options?.pageSize ?? 20));
  if (options?.sentiment) params.set("sentiment", options.sentiment);

  const res = await fetch(`${API_BASE_URL}/history/${sessionId}/articles?${params.toString()}`, { cache: "no-store" });
  return parseJson<AnalyzedArticlesResponse>(res);
}

export async function fetchOverview(): Promise<OverviewResponse> {
  const res = await fetch(`${API_BASE_URL}/overview`, { cache: "no-store" });
  return parseJson<OverviewResponse>(res);
}

export async function fetchAiMlProfile(): Promise<AiMlProfile> {
  const res = await fetch(`${API_BASE_URL}/ai-ml/profile`, { cache: "no-store" });
  return parseJson<AiMlProfile>(res);
}

export async function fetchWatchlist(): Promise<{ items: WatchlistItem[] }> {
  const res = await fetch(`${API_BASE_URL}/watchlist`, { cache: "no-store" });
  return parseJson<{ items: WatchlistItem[] }>(res);
}

export async function addWatchlistItem(keyword: string, intervalMinutes = 30): Promise<WatchlistItem> {
  const res = await fetch(`${API_BASE_URL}/watchlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keyword, interval_minutes: intervalMinutes, enabled: true }),
  });
  return parseJson<WatchlistItem>(res);
}

export async function deleteWatchlistItem(watchlistId: string): Promise<{ removed: boolean }> {
  const res = await fetch(`${API_BASE_URL}/watchlist/${watchlistId}`, { method: "DELETE" });
  return parseJson<{ removed: boolean }>(res);
}

export async function runWatchlistNow(): Promise<{ ran: number }> {
  const res = await fetch(`${API_BASE_URL}/watchlist/run`, { method: "POST" });
  return parseJson<{ ran: number }>(res);
}

export async function fetchAlertRules(): Promise<{ items: AlertRule[] }> {
  const res = await fetch(`${API_BASE_URL}/alerts/rules`, { cache: "no-store" });
  return parseJson<{ items: AlertRule[] }>(res);
}

export async function addAlertRule(
  name: string,
  metric: "negative_ratio" | "volume_spike" | "polarity_shift",
  threshold: number,
): Promise<AlertRule> {
  const res = await fetch(`${API_BASE_URL}/alerts/rules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, metric, threshold, enabled: true }),
  });
  return parseJson<AlertRule>(res);
}

export async function evaluateAlerts(): Promise<{ evaluations: Array<Record<string, unknown>> }> {
  const res = await fetch(`${API_BASE_URL}/alerts/evaluate`, { method: "POST" });
  return parseJson<{ evaluations: Array<Record<string, unknown>> }>(res);
}

export async function fetchAlertEvents(limit = 30): Promise<{ items: AlertEvent[] }> {
  const res = await fetch(`${API_BASE_URL}/alerts/events?limit=${limit}`, { cache: "no-store" });
  return parseJson<{ items: AlertEvent[] }>(res);
}

export async function compareKeywords(keywords: string[]): Promise<{ items: CompareItem[] }> {
  const res = await fetch(`${API_BASE_URL}/compare`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keywords }),
  });
  return parseJson<{ items: CompareItem[] }>(res);
}

export async function fetchSourceReliability(days = 30): Promise<{ items: SourceReliabilityItem[] }> {
  const res = await fetch(`${API_BASE_URL}/source-reliability?days=${days}`, { cache: "no-store" });
  return parseJson<{ items: SourceReliabilityItem[] }>(res);
}

export async function fetchEntities(sessionId?: string): Promise<{ items: EntityItem[] }> {
  const query = sessionId ? `?session_id=${sessionId}` : "";
  const res = await fetch(`${API_BASE_URL}/entities${query}`, { cache: "no-store" });
  return parseJson<{ items: EntityItem[] }>(res);
}

export async function fetchTopicClusters(days = 14): Promise<{ items: TopicClusterItem[] }> {
  const res = await fetch(`${API_BASE_URL}/topic-clusters?days=${days}`, { cache: "no-store" });
  return parseJson<{ items: TopicClusterItem[] }>(res);
}

export async function fetchAnomalies(days = 30): Promise<{ items: AnomalyItem[] }> {
  const res = await fetch(`${API_BASE_URL}/anomalies?days=${days}`, { cache: "no-store" });
  return parseJson<{ items: AnomalyItem[] }>(res);
}

export async function fetchSessionReport(sessionId: string): Promise<{ session_id: string; report_markdown: string; report_html: string }> {
  const res = await fetch(`${API_BASE_URL}/reports/session/${sessionId}`, { cache: "no-store" });
  return parseJson<{ session_id: string; report_markdown: string; report_html: string }>(res);
}

export async function loginDemo(username: string, password: string): Promise<{ access_token: string; token_type: string; expires_in: number; role: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return parseJson<{ access_token: string; token_type: string; expires_in: number; role: string }>(res);
}

export async function fetchMe(token: string): Promise<{ username: string; role: string; expires_at: number }> {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  return parseJson<{ username: string; role: string; expires_at: number }>(res);
}

export async function fetchMetrics(): Promise<{
  uptime_seconds: number;
  total_sessions: number;
  total_articles: number;
  total_alert_events: number;
  total_watchlist_items: number;
  scheduler_interval_seconds: number;
}> {
  const res = await fetch(`${API_BASE_URL}/metrics`, { cache: "no-store" });
  return parseJson<{
    uptime_seconds: number;
    total_sessions: number;
    total_articles: number;
    total_alert_events: number;
    total_watchlist_items: number;
    scheduler_interval_seconds: number;
  }>(res);
}
