"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

import { fetchHistory, fetchSessionArticles } from "@/lib/api";
import { anim01FadeUp, anim07StaggerContainer, anim08CardLift, anim22TiltIn } from "@/lib/animations";
import { Article } from "@/lib/types";

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [sentiment, setSentiment] = useState<"all" | "positive" | "negative" | "neutral">("all");
  const [sort, setSort] = useState<"desc" | "asc">("desc");

  const filtered = useMemo(() => {
    let base = articles.filter((a) => a.title.toLowerCase().includes(query.toLowerCase()));
    if (sentiment !== "all") {
      base = base.filter((a) => a.sentiment_label === sentiment);
    }
    return [...base].sort((a, b) => {
      const at = new Date(a.published_at ?? "1970-01-01").getTime();
      const bt = new Date(b.published_at ?? "1970-01-01").getTime();
      return sort === "desc" ? bt - at : at - bt;
    });
  }, [articles, query, sentiment, sort]);

  const loadArticles = async () => {
    setLoading(true);
    try {
      const history = await fetchHistory();
      const latest = history.sessions[0];
      if (!latest) {
        setArticles([]);
        return;
      }
      const response = await fetchSessionArticles(latest.session_id, {
        page: 1,
        pageSize: 100,
        sentiment: sentiment === "all" ? undefined : sentiment,
      });
      setArticles(response.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadArticles();
  }, []);

  return (
    <motion.section variants={anim07StaggerContainer} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={anim01FadeUp}>
        <h1 className="font-[var(--font-headline)] text-2xl font-bold text-text">Article  Explorer</h1>
        <p className="mt-2 text-sm text-muted">Search articles, filter by sentiment, and sort by date from real analyzed sessions.</p>
      </motion.div>

        <motion.div variants={anim22TiltIn} className="mt-6 grid gap-3 md:grid-cols-4">
          <button onClick={loadArticles} className="rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-[#072013]">
            {loading ? "Loading..." : "Load Latest Session"}
          </button>
          <input
            value={query}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            className="ui-input"
            placeholder="Search titles"
          />
          <select value={sentiment} onChange={(e: ChangeEvent<HTMLSelectElement>) => setSentiment(e.target.value as typeof sentiment)} className="ui-select">
            <option value="all">All sentiments</option>
            <option value="positive">Positive</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
          </select>
          <select value={sort} onChange={(e: ChangeEvent<HTMLSelectElement>) => setSort(e.target.value as "desc" | "asc")} className="ui-select">
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>
        </motion.div>

        <motion.div variants={anim08CardLift} className="mt-8 overflow-x-auto rounded-2xl border border-border bg-panel p-4">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="pb-3">Title</th>
                <th className="pb-3">Source</th>
                <th className="pb-3">Sentiment</th>
                <th className="pb-3">Confidence</th>
                <th className="pb-3">Published Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((article, index) => (
                <tr key={`${article.url}-${index}`} className="border-t border-border">
                  <td className="py-3 pr-4">{article.title}</td>
                  <td className="py-3 pr-4 text-muted">{article.source}</td>
                  <td className="py-3 pr-4 capitalize">{article.sentiment_label ?? "neutral"}</td>
                  <td className="py-3 pr-4">{(article.confidence_score ?? 0).toFixed(2)}</td>
                  <td className="py-3 text-muted">{article.published_at ? new Date(article.published_at).toLocaleString() : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

      </motion.section>
  );
}
