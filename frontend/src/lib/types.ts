export type SentimentLabel = "positive" | "negative" | "neutral";

export interface Article {
  article_id?: string;
  session_id?: string;
  title: string;
  source: string;
  content: string;
  url: string;
  published_at: string;
  source_type?: string;
  sentiment_label?: SentimentLabel;
  confidence_score?: number;
}

export interface NewsResponse {
  query: string;
  total_articles: number;
  articles: Article[];
}

export interface AnalyzeSummary {
  session_id: string;
  query: string;
  total_articles: number;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
  average_confidence: number;
  top_sources: Record<string, number>;
  status: string;
  ai_ml_enabled?: boolean;
  ml_model_name?: string;
  ml_framework?: string;
  ml_task?: string;
}

export interface AiMlProfile {
  ai_ml_enabled: boolean;
  task: string;
  framework: string;
  backend: string;
  model_name: string;
  model_loaded: boolean;
}

export interface AnalyzeQueued {
  session_id: string;
  status: string;
  total_articles: number;
}

export interface TrendResponse {
  trending_keywords: Record<string, number>;
  sentiment_distribution: {
    positive: number;
    negative: number;
    neutral: number;
  };
  top_sources: Record<string, number>;
  sentiment_timeline: Array<{
    date: string;
    positive: number;
    negative: number;
    neutral: number;
  }>;
  window_days: number;
  article_count: number;
}

export interface SessionHistoryItem {
  session_id: string;
  query: string;
  total_articles: number;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
  status: string;
  created_at: string;
}

export interface SessionHistoryResponse {
  sessions: SessionHistoryItem[];
}

export interface AnalyzedArticlesResponse {
  total: number;
  page: number;
  page_size: number;
  items: Article[];
}

export interface OverviewResponse {
  total_sessions: number;
  total_articles: number;
  sentiment_distribution: {
    positive: number;
    negative: number;
    neutral: number;
  };
  top_keywords: Record<string, number>;
}

export interface WatchlistItem {
  watchlist_id: string;
  keyword: string;
  interval_minutes: number;
  enabled: boolean;
  last_run_at?: string;
  last_session_id?: string;
}

export interface AlertRule {
  rule_id: string;
  name: string;
  metric: "negative_ratio" | "volume_spike" | "polarity_shift";
  threshold: number;
  enabled: boolean;
}

export interface AlertEvent {
  event_id: string;
  event_type: string;
  severity: "info" | "warning" | "critical";
  message: string;
  created_at: string;
  payload: Record<string, unknown>;
}

export interface CompareItem {
  keyword: string;
  total_articles: number;
  positive: number;
  negative: number;
  neutral: number;
  score: number;
}

export interface SourceReliabilityItem {
  source: string;
  total: number;
  positive: number;
  negative: number;
  neutral: number;
  reliability_score: number;
  badge: "low" | "medium" | "high";
}

export interface EntityItem {
  entity: string;
  mentions: number;
}

export interface TopicClusterItem {
  cluster: string;
  size: number;
  examples: string[];
}

export interface AnomalyItem {
  date: string;
  article_count: number;
  z_score: number;
  severity: "medium" | "high";
}
