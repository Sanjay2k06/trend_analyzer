"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import { fetchHistory, fetchOverview, fetchSessionArticles, fetchTrends, runAnalysis } from "@/lib/api";
import { AnalyzeSummary, Article, SessionHistoryItem, TrendResponse } from "@/lib/types";

type SourceScore = {
  source: string;
  total: number;
  positive: number;
  negative: number;
  neutral: number;
  score: number;
};

type EntityScore = {
  entity: string;
  mentions: number;
  positive: number;
  negative: number;
};

type Playbook = {
  name: string;
  keywords: string[];
  days: number;
  rule: string;
};

const PLAYBOOKS: Playbook[] = [
  { name: "Risk Radar", keywords: ["regulation", "lawsuit", "security breach"], days: 3, rule: "negative > 35%" },
  { name: "Launch Pulse", keywords: ["launch", "release", "product update"], days: 7, rule: "positive growth > 10%" },
  { name: "Brand Strength", keywords: ["brand", "customer", "review"], days: 14, rule: "neutral+positive > 70%" },
  { name: "Policy Lens", keywords: ["policy", "compliance", "government"], days: 30, rule: "news volume spike > 2x" },
];

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
}

function extractEntities(articles: Article[]): EntityScore[] {
  const map = new Map<string, EntityScore>();

  for (const article of articles) {
    const words = article.title.match(/\b[A-Z][a-zA-Z]{2,}\b/g) ?? [];
    for (const entity of words) {
      const existing = map.get(entity) ?? { entity, mentions: 0, positive: 0, negative: 0 };
      existing.mentions += 1;
      if (article.sentiment_label === "positive") existing.positive += 1;
      if (article.sentiment_label === "negative") existing.negative += 1;
      map.set(entity, existing);
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.mentions - a.mentions)
    .slice(0, 10);
}

function sourceConsensus(articles: Article[]): SourceScore[] {
  const map = new Map<string, SourceScore>();

  for (const article of articles) {
    const source = article.source || "Unknown";
    const existing = map.get(source) ?? {
      source,
      total: 0,
      positive: 0,
      negative: 0,
      neutral: 0,
      score: 0,
    };

    existing.total += 1;
    if (article.sentiment_label === "positive") existing.positive += 1;
    else if (article.sentiment_label === "negative") existing.negative += 1;
    else existing.neutral += 1;

    map.set(source, existing);
  }

  return Array.from(map.values())
    .map((entry) => ({
      ...entry,
      score: entry.total === 0 ? 0 : Math.round(((entry.positive - entry.negative) / entry.total) * 100),
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);
}

function simpleForecast(values: number[], multiplier: number): number {
  if (values.length < 2) {
    return values[values.length - 1] ?? 0;
  }
  const delta = values[values.length - 1] - values[values.length - 2];
  return Math.max(0, Math.round(values[values.length - 1] + delta * multiplier));
}

export default function InnovationPage() {
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<SessionHistoryItem | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [trends, setTrends] = useState<TrendResponse | null>(null);
  const [overviewSessions, setOverviewSessions] = useState(0);
  const [overviewArticles, setOverviewArticles] = useState(0);
  const [scenarioMultiplier, setScenarioMultiplier] = useState(1);
  const [ruleThreshold, setRuleThreshold] = useState(35);
  const [ruleTriggered, setRuleTriggered] = useState(false);
  const [copilotText, setCopilotText] = useState<string[]>([]);
  const [compareKeywords, setCompareKeywords] = useState("OpenAI,Google,Microsoft");
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareRows, setCompareRows] = useState<Array<{ keyword: string; total: number; pos: number; neg: number; score: number }>>([]);
  const [selectedPlaybook, setSelectedPlaybook] = useState<Playbook>(PLAYBOOKS[0]);

  const loadBase = async () => {
    setLoading(true);
    try {
      const [history, trendData, overview] = await Promise.all([fetchHistory(), fetchTrends(14), fetchOverview()]);
      const latest = history.sessions[0] ?? null;
      setSession(latest);
      setTrends(trendData);
      setOverviewSessions(overview.total_sessions);
      setOverviewArticles(overview.total_articles);

      if (latest) {
        const res = await fetchSessionArticles(latest.session_id, { page: 1, pageSize: 100 });
        setArticles(res.items);
      } else {
        setArticles([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadBase();
  }, []);

  const sentimentBase = useMemo(() => {
    const positive = articles.filter((a) => a.sentiment_label === "positive").length;
    const negative = articles.filter((a) => a.sentiment_label === "negative").length;
    const neutral = articles.length - positive - negative;
    const total = Math.max(articles.length, 1);

    return {
      positive,
      negative,
      neutral,
      positivePct: Math.round((positive / total) * 100),
      negativePct: Math.round((negative / total) * 100),
      neutralPct: Math.round((neutral / total) * 100),
    };
  }, [articles]);

  const narrativeShift = useMemo(() => {
    const timeline = trends?.sentiment_timeline ?? [];
    if (timeline.length < 2) {
      return { direction: "stable", magnitude: 0, message: "Not enough trend points yet." };
    }

    const prev = timeline[timeline.length - 2];
    const latest = timeline[timeline.length - 1];
    const prevScore = prev.positive - prev.negative;
    const latestScore = latest.positive - latest.negative;
    const change = latestScore - prevScore;

    if (Math.abs(change) < 3) {
      return { direction: "stable", magnitude: Math.abs(change), message: "Narrative remains stable." };
    }

    if (change > 0) {
      return { direction: "up", magnitude: change, message: `Positive narrative accelerated by ${change} points.` };
    }

    return { direction: "down", magnitude: Math.abs(change), message: `Risk narrative increased by ${Math.abs(change)} points.` };
  }, [trends]);

  const sourceScores = useMemo(() => sourceConsensus(articles), [articles]);

  const consensus = useMemo(() => {
    if (sourceScores.length === 0) return 0;
    const avg = sourceScores.reduce((acc, s) => acc + s.score, 0) / sourceScores.length;
    return Math.round(avg);
  }, [sourceScores]);

  const eventTimeline = useMemo(() => {
    return articles.slice(0, 8).map((article) => {
      const impact = article.sentiment_label === "negative" ? "high" : article.sentiment_label === "positive" ? "medium" : "low";
      return {
        title: article.title,
        source: article.source,
        impact,
        published: article.published_at ? new Date(article.published_at).toLocaleString() : "Unknown",
      };
    });
  }, [articles]);

  const forecast = useMemo(() => {
    const points = trends?.sentiment_timeline ?? [];
    const pos = points.map((p) => p.positive);
    const neg = points.map((p) => p.negative);
    const neu = points.map((p) => p.neutral);

    return {
      positive: simpleForecast(pos, scenarioMultiplier),
      negative: simpleForecast(neg, scenarioMultiplier),
      neutral: simpleForecast(neu, scenarioMultiplier),
    };
  }, [trends, scenarioMultiplier]);

  const entities = useMemo(() => extractEntities(articles), [articles]);

  const trustQuality = useMemo(() => {
    if (articles.length === 0) {
      return { sourceDiversity: 0, duplicateRate: 0, avgConfidence: 0 };
    }

    const uniqueSources = new Set(articles.map((a) => a.source));
    const normalized = articles.map((a) => normalizeTitle(a.title));
    const uniqueTitles = new Set(normalized);
    const duplicateRate = Math.round(((normalized.length - uniqueTitles.size) / normalized.length) * 100);
    const avgConfidence =
      Math.round(
        (articles.reduce((acc, a) => acc + (a.confidence_score ?? 0), 0) / Math.max(articles.length, 1)) * 100,
      ) / 100;

    return {
      sourceDiversity: uniqueSources.size,
      duplicateRate,
      avgConfidence,
    };
  }, [articles]);

  const evaluateRule = () => {
    setRuleTriggered(sentimentBase.negativePct >= ruleThreshold);
  };

  const generateCopilot = () => {
    const bullets = [
      `Session scope: ${articles.length} articles from ${sourceScores.length} active sources.`,
      `Narrative shift: ${narrativeShift.message}`,
      `Current sentiment split: +${sentimentBase.positivePct}% / ~${sentimentBase.neutralPct}% / -${sentimentBase.negativePct}%.`,
      `Consensus score across sources: ${consensus}.`,
      `Recommended next action: track ${selectedPlaybook.name.toLowerCase()} for ${selectedPlaybook.days} days.`,
    ];
    setCopilotText(bullets);
  };

  const runCompetitiveBoard = async (e: FormEvent) => {
    e.preventDefault();
    const keywords = compareKeywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean)
      .slice(0, 5);

    if (keywords.length === 0) {
      setCompareRows([]);
      return;
    }

    setCompareLoading(true);
    try {
      const rows: Array<{ keyword: string; total: number; pos: number; neg: number; score: number }> = [];
      for (const keyword of keywords) {
        const result = await runAnalysis(keyword, false, { includeTwitter: false });
        if ("positive_count" in result) {
          const score = result.total_articles > 0 ? Math.round(((result.positive_count - result.negative_count) / result.total_articles) * 100) : 0;
          rows.push({
            keyword,
            total: result.total_articles,
            pos: result.positive_count,
            neg: result.negative_count,
            score,
          });
        }
      }
      rows.sort((a, b) => b.score - a.score);
      setCompareRows(rows);
    } finally {
      setCompareLoading(false);
    }
  };

  return (
    <section className="space-y-6">
      <header className="rounded-xl border border-border/30 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">Intelligence Studio</p>
        <h1 className="mt-2 font-[var(--font-headline)] text-2xl font-bold text-text">Strategic Signal Command Center</h1>
        <p className="mt-2 text-sm text-muted">
          Ten production-ready intelligence modules running on your existing API stack with live data from sessions and trend endpoints.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
          <span>Sessions: {overviewSessions}</span>
          <span>Articles: {overviewArticles}</span>
          <span>Latest Session: {session?.query ?? "none"}</span>
            <button className="ui-btn border border-border px-3 py-1" onClick={() => void loadBase()}>
              {loading ? "Refreshing..." : "Refresh Intelligence"}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text mb-3">Momentum Shift Signal</h2>
            <p className="text-sm text-text">{narrativeShift.message}</p>
            <p className="mt-2 text-xs text-muted">Magnitude: {narrativeShift.magnitude}</p>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text mb-3">Cross-Source Alignment Index</h2>
            <p className="text-sm text-text">Consensus score: {consensus}</p>
            <ul className="mt-3 space-y-2 text-xs text-text">
              {sourceScores.slice(0, 4).map((item) => (
                <li key={item.source}>
                  {item.source}: {item.score} ({item.total} docs)
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text mb-3">Narrative Event Timeline</h2>
            <ul className="mt-3 space-y-2 text-xs text-text">
              {eventTimeline.slice(0, 4).map((event) => (
                <li key={`${event.title}-${event.published}`}>
                  [{event.impact}] {event.title}
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text mb-3">Scenario Projection</h2>
            <label className="mt-2 block text-xs text-text">Scenario multiplier: {scenarioMultiplier.toFixed(1)}x</label>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={scenarioMultiplier}
              onChange={(e) => setScenarioMultiplier(Number(e.target.value))}
              className="mt-2 w-full"
            />
            <p className="mt-3 text-xs text-text">
              Forecast next window: Pos {forecast.positive} | Neu {forecast.neutral} | Neg {forecast.negative}
            </p>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text mb-3">Entity Signal Map</h2>
            <ul className="mt-3 space-y-2 text-xs text-text">
              {entities.slice(0, 5).map((entity) => (
                <li key={entity.entity}>
                  {entity.entity}: mentions {entity.mentions}, +{entity.positive}/-{entity.negative}
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text mb-3">Competitive Signal Matrix</h2>
            <form className="mt-3 space-y-2" onSubmit={(e) => void runCompetitiveBoard(e)}>
              <input
                className="ui-input"
                value={compareKeywords}
                onChange={(e) => setCompareKeywords(e.target.value)}
                placeholder="OpenAI,Google,Microsoft"
              />
              <button type="submit" className="ui-btn w-full bg-accent text-[#4b3935]">
                {compareLoading ? "Running..." : "Compare Signals"}
              </button>
            </form>
            <ul className="mt-3 space-y-2 text-xs text-text">
              {compareRows.map((row) => (
                <li key={row.keyword}>
                  {row.keyword}: score {row.score} ({row.total} articles)
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text mb-3">Smart Alert Rules</h2>
            <label className="mt-2 block text-xs text-text">Trigger when negative share is at least {ruleThreshold}%</label>
            <input type="range" min="10" max="80" value={ruleThreshold} onChange={(e) => setRuleThreshold(Number(e.target.value))} className="mt-2 w-full" />
            <button className="ui-btn mt-3 w-full border border-border" onClick={evaluateRule}>
              Check Rule
            </button>
            <p className="mt-2 text-xs text-text">Status: {ruleTriggered ? "TRIGGERED" : "clear"}</p>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text mb-3">Insight Brief Generator</h2>
            <button className="ui-btn mt-3 w-full border border-border" onClick={generateCopilot}>
              Generate Brief
            </button>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-xs text-text">
              {copilotText.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text mb-3">Signal Quality Metrics</h2>
            <ul className="mt-3 space-y-2 text-xs text-text">
              <li>Source diversity: {trustQuality.sourceDiversity}</li>
              <li>Duplicate story rate: {trustQuality.duplicateRate}%</li>
              <li>Average confidence: {trustQuality.avgConfidence}</li>
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm md:col-span-2 lg:col-span-3">
            <h2 className="text-base font-semibold text-text mb-3">Strategic Playbooks</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
              {PLAYBOOKS.map((playbook) => (
                <button
                  key={playbook.name}
                  onClick={() => setSelectedPlaybook(playbook)}
                  className={`rounded-xl border p-4 text-left ${selectedPlaybook.name === playbook.name ? "border-accent bg-accent/10" : "border-border bg-panel"}`}
                >
                  <p className="text-sm font-semibold text-text">{playbook.name}</p>
                  <p className="mt-2 text-xs text-text">Keywords: {playbook.keywords.join(", ")}</p>
                  <p className="mt-1 text-xs text-text">Window: {playbook.days} days</p>
                  <p className="mt-1 text-xs text-text">Rule: {playbook.rule}</p>
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm text-text">
              Active playbook: {selectedPlaybook.name}. Track {selectedPlaybook.keywords.join(", ")} for {selectedPlaybook.days} days.
            </p>
          </article>
        </div>
    </section>
  );
}
