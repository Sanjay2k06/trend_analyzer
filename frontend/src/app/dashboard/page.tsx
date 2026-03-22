"use client";

import { useState, useMemo, ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { SentimentPie } from "@/components/dashboard/sentiment-pie";
import { TimelineChart } from "@/components/dashboard/timeline-chart";
import { fetchSessionArticles, fetchTrends, runAnalysis } from "@/lib/api";
import { Article } from "@/lib/types";
import { toast } from "@/lib/notifications";

export default function DashboardPage() {
  const [keyword, setKeyword] = useState("AI");
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);
  const [timeline, setTimeline] = useState<Array<{ date: string; positive: number; neutral: number; negative: number }>>([]);
  const [summary, setSummary] = useState({ positive: 0, negative: 0, neutral: 0, total: 0, confidence: 0 });
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const onAnalyze = async () => {
    setLoading(true);
    try {
      const analysisRes = await runAnalysis(keyword, false, { includeTwitter: false });
      if (!("positive_count" in analysisRes)) throw new Error("Analysis did not return summary payload");

      setSummary({
        positive: analysisRes.positive_count,
        negative: analysisRes.negative_count,
        neutral: analysisRes.neutral_count,
        total: analysisRes.total_articles,
        confidence: analysisRes.average_confidence,
      });

      const [sessionArticlesRes, trendsRes] = await Promise.all([
        fetchSessionArticles(analysisRes.session_id, { page: 1, pageSize: 15 }),
        fetchTrends(7),
      ]);
      setArticles(sessionArticlesRes.items);
      setTimeline(trendsRes.sentiment_timeline);
      toast.success("Analysis completed successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to run analysis");
    } finally {
      setLoading(false);
    }
  };

  const timelineData = useMemo(
    () => timeline.map((item) => ({
      label: item.date.slice(5),
      positive: item.positive,
      neutral: item.neutral,
      negative: item.negative,
    })),
    [timeline],
  );

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="border-b border-border/20 pb-4">
        <h1 className="font-[var(--font-headline)] text-2xl font-bold text-text">Intelligence Dashboard</h1>
        <p className="mt-1 text-sm text-muted">Comprehensive sentiment analysis and trend monitoring platform</p>
      </div>

      {/* Intelligence Overview Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Intelligence Overview</h2>
        
        {/* Analysis Control Card - Large Primary Card */}
        <div className="rounded-xl border border-border/30 bg-white p-6 shadow-md">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-text">Run Analysis</h3>
            <p className="mt-1 text-sm text-muted">Enter a keyword to analyze sentiment across multiple sources</p>
          </div>
          <div className="flex gap-3">
            <input
              value={keyword}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setKeyword(e.target.value)}
              className="flex-1 rounded-lg border border-border/30 bg-panel/30 px-4 py-2.5 text-text placeholder-muted shadow-sm transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              placeholder="Enter keyword (e.g. AI, NVIDIA, OpenAI)"
            />
            <button
              onClick={onAnalyze}
              disabled={loading}
              className="rounded-lg bg-gradient-to-r from-accent to-accent2 px-8 py-2.5 font-semibold text-white shadow-md transition-all hover:shadow-lg disabled:opacity-50"
            >
              {loading ? "Analyzing..." : "Start Analysis"}
            </button>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-4 gap-4">
          <div className="rounded-lg border border-border/20 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium uppercase tracking-wide text-muted">Total Articles</div>
            <div className="mt-2 text-2xl font-bold text-text">{summary.total}</div>
          </div>
          <div className="rounded-lg border border-border/20 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium uppercase tracking-wide text-muted">Positive</div>
            <div className="mt-2 text-2xl font-bold text-green-600">{summary.positive}</div>
          </div>
          <div className="rounded-lg border border-border/20 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium uppercase tracking-wide text-muted">Negative</div>
            <div className="mt-2 text-2xl font-bold text-red-600">{summary.negative}</div>
          </div>
          <div className="rounded-lg border border-border/20 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium uppercase tracking-wide text-muted">Confidence</div>
            <div className="mt-2 text-2xl font-bold text-text">{summary.confidence.toFixed(1)}%</div>
          </div>
        </div>
      </section>

      {/* Signals Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Sentiment Signals</h2>
        
        <div className="grid grid-cols-2 gap-6">
          {/* Sentiment Distribution - Large Card */}
          <div className="rounded-xl border border-border/30 bg-white p-6 shadow-md">
            <h3 className="mb-4 text-base font-semibold text-text">Sentiment Distribution</h3>
            {loading ? (
              <LoadingSkeleton className="h-[280px]" />
            ) : (
              <SentimentPie positive={summary.positive} negative={summary.negative} neutral={summary.neutral} />
            )}
          </div>

          {/* Momentum Shift Signal - Large Card */}
          <div className="rounded-xl border border-border/30 bg-white p-6 shadow-md">
            <h3 className="mb-4 text-base font-semibold text-text">Momentum Trends</h3>
            {loading ? (
              <LoadingSkeleton className="h-[280px]" />
            ) : (
              <TimelineChart data={timelineData} />
            )}
          </div>
        </div>
      </section>

      {/* Narrative Timeline Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Narrative Timeline</h2>
        
        {/* Full Width Large Card */}
        <div className="rounded-xl border border-border/30 bg-white p-6 shadow-md">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-text">Article Intelligence</h3>
            <div className="flex gap-2">
              <button className="rounded-lg border border-border/30 px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent">
                Export
              </button>
              <button className="rounded-lg border border-border/30 px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent">
                Filter
              </button>
            </div>
          </div>
          
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <LoadingSkeleton key={i} className="h-20" />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mb-2 text-4xl">📊</div>
              <p className="text-sm text-muted">Run an analysis to see article intelligence</p>
            </div>
          ) : (
            <div className="space-y-3">
              {articles.slice(0, 5).map((article) => (
                 <div
                  key={article.url}
                  onClick={() => setSelectedArticle(article)}
                  className="cursor-pointer rounded-lg border border-border/20 bg-panel/30 p-4 transition-all hover:border-accent/30 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="font-medium text-text line-clamp-1">{article.title}</h4>
                      <p className="mt-1 text-xs text-muted line-clamp-2">{article.summary || "No summary available"}</p>
                      <div className="mt-2 flex items-center gap-3 text-xs text-muted">
                        <span>{article.source}</span>
                        <span>•</span>
                        <span>{new Date(article.published_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          article.sentiment === "positive"
                            ? "bg-green-100 text-green-700"
                            : article.sentiment === "negative"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {article.sentiment}
                      </span>
                      <span className="text-xs text-muted">{(article.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Supporting Tools Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Analysis Tools</h2>
        
        <div className="grid grid-cols-3 gap-4">
          {/* Smaller Action Cards */}
          <button className="rounded-lg border border-border/30 bg-white p-6 text-left shadow-sm transition-all hover:border-accent/50 hover:shadow-md">
            <div className="mb-2 text-2xl">🔍</div>
            <h3 className="font-semibold text-text">Deep Dive</h3>
            <p className="mt-1 text-xs text-muted">Analyze entity relationships</p>
          </button>
          
          <button className="rounded-lg border border-border/30 bg-white p-6 text-left shadow-sm transition-all hover:border-accent/50 hover:shadow-md">
            <div className="mb-2 text-2xl">📈</div>
            <h3 className="font-semibold text-text">Trend Forecast</h3>
            <p className="mt-1 text-xs text-muted">Project sentiment trajectory</p>
          </button>
          
          <button className="rounded-lg border border-border/30 bg-white p-6 text-left shadow-sm transition-all hover:border-accent/50 hover:shadow-md">
            <div className="mb-2 text-2xl">⚡</div>
            <h3 className="font-semibold text-text">Alert Rules</h3>
            <p className="mt-1 text-xs text-muted">Configure smart alerts</p>
          </button>
        </div>
      </section>

      {/* Article Detail Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedArticle(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="max-w-2xl w-full rounded-xl border border-border/30 bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between">
                <h3 className="flex-1 text-lg font-semibold text-text">{selectedArticle.title}</h3>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="text-muted hover:text-text"
                >
                  ✕
                </button>
              </div>
              <p className="mb-4 text-sm text-muted">{selectedArticle.summary || "No summary available"}</p>
              <div className="flex items-center gap-4 text-sm text-muted">
                <span className="font-medium">{selectedArticle.source}</span>
                <span>•</span>
                <span>{new Date(selectedArticle.published_at).toLocaleString()}</span>
                <span>•</span>
                <span
                  className={`font-semibold ${
                    selectedArticle.sentiment === "positive"
                      ? "text-green-600"
                      : selectedArticle.sentiment === "negative"
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {selectedArticle.sentiment} ({(selectedArticle.confidence * 100).toFixed(0)}%)
                </span>
              </div>
              <div className="mt-4 flex gap-2">
                <a
                  href={selectedArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-accent2"
                >
                  Read Full Article
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
