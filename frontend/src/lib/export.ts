/**
 * Export utilities for data analysis results
 */

import { Article, AnalyzedArticlesResponse, TrendResponse } from "./types";

/**
 * Convert articles to CSV format
 */
export function exportArticlesToCSV(articles: Article[], filename: string = "articles.csv") {
  const headers = ["Title", "Source", "Published At", "Sentiment", "Confidence", "URL"];
  const rows = articles.map((article) => [
    `"${article.title.replace(/"/g, '""')}"`,
    `"${article.source || 'N/A'}"`,
    article.published_at || "N/A",
    article.sentiment_label || "N/A",
    article.confidence_score?.toFixed(2) || "N/A",
    `"${article.url}"`,
  ]);

  const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
  downloadFile(csvContent, filename, "text/csv");
}

/**
 * Export analysis summary to JSON
 */
export function exportAnalysisToJSON(data: {
  summary: { positive: number; negative: number; neutral: number; total: number; confidence: number };
  articles: Article[];
  timeline?: Array<{ date: string; positive: number; neutral: number; negative: number }>;
  keyword: string;
  timestamp: string;
}, filename: string = "analysis.json") {
  const jsonContent = JSON.stringify(data, null, 2);
  downloadFile(jsonContent, filename, "application/json");
}

/**
 * Export trends data to JSON
 */
export function exportTrendsToJSON(trends: TrendResponse, filename: string = "trends.json") {
  const jsonContent = JSON.stringify(trends, null, 2);
  downloadFile(jsonContent, filename, "application/json");
}

/**
 * Helper to trigger file download in browser
 */
function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copy analysis summary to clipboard
 */
export async function copyAnalysisToClipboard(data: {
  keyword: string;
  summary: { positive: number; negative: number; neutral: number; total: number; confidence: number };
}) {
  const text = `
📊 News Sentiment Analysis: "${data.keyword}"

✅ Positive: ${data.summary.positive} (${((data.summary.positive / data.summary.total) * 100).toFixed(1)}%)
⚖️ Neutral: ${data.summary.neutral} (${((data.summary.neutral / data.summary.total) * 100).toFixed(1)}%)
❌ Negative: ${data.summary.negative} (${((data.summary.negative / data.summary.total) * 100).toFixed(1)}%)

📈 Total Articles: ${data.summary.total}
🎯 Avg Confidence: ${(data.summary.confidence * 100).toFixed(1)}%
  `.trim();

  await navigator.clipboard.writeText(text);
}

/**
 * Generate shareable link with encoded query parameters
 */
export function generateShareableLink(keyword: string): string {
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  return `${baseUrl}/dashboard?q=${encodeURIComponent(keyword)}&share=true`;
}
