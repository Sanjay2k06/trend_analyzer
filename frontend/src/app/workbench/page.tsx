"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import {
  AdvancedFiltersPanel,
  AiMlStatusPanel,
  AlertEnginePanel,
  AnalystActionPanel,
  AuthPanel,
  ComparePanel,
  EntityClustersPanel,
  NotificationPanel,
  ReportPanel,
  SourceTrustPanel,
  TimelinePlaybackPanel,
  WatchlistPanel,
  WorkbenchHeader,
} from "@/components/workbench/sections";

import {
  addAlertRule,
  addWatchlistItem,
  compareKeywords,
  deleteWatchlistItem,
  evaluateAlerts,
  fetchAiMlProfile,
  fetchAlertEvents,
  fetchAlertRules,
  fetchAnomalies,
  fetchEntities,
  fetchHistory,
  fetchMetrics,
  fetchSessionArticles,
  fetchSessionReport,
  fetchSourceReliability,
  fetchTopicClusters,
  fetchTrends,
  fetchWatchlist,
  loginDemo,
  runWatchlistNow,
} from "@/lib/api";
import {
  AlertEvent,
  AlertRule,
  AiMlProfile,
  AnomalyItem,
  Article,
  CompareItem,
  EntityItem,
  SourceReliabilityItem,
  TopicClusterItem,
  WatchlistItem,
} from "@/lib/types";

export default function WorkbenchPage() {
  const [role, setRole] = useState<"viewer" | "analyst">("analyst");
  const [watchKeyword, setWatchKeyword] = useState("nvidia");
  const [watchInterval, setWatchInterval] = useState(30);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);

  const [alertName, setAlertName] = useState("Negative Ratio Alert");
  const [alertMetric, setAlertMetric] = useState<"negative_ratio" | "volume_spike" | "polarity_shift">("negative_ratio");
  const [alertThreshold, setAlertThreshold] = useState(0.35);
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [events, setEvents] = useState<AlertEvent[]>([]);

  const [compareInput, setCompareInput] = useState("openai, google");
  const [compareRows, setCompareRows] = useState<CompareItem[]>([]);

  const [reportMarkdown, setReportMarkdown] = useState("");
  const [latestSessionId, setLatestSessionId] = useState("");

  const [sourceReliability, setSourceReliability] = useState<SourceReliabilityItem[]>([]);
  const [clusters, setClusters] = useState<TopicClusterItem[]>([]);
  const [entities, setEntities] = useState<EntityItem[]>([]);
  const [anomalies, setAnomalies] = useState<AnomalyItem[]>([]);

  const [timeline, setTimeline] = useState<Array<{ date: string; positive: number; negative: number; neutral: number }>>([]);
  const [timelineIndex, setTimelineIndex] = useState(0);

  const [sourceFilter, setSourceFilter] = useState("");
  const [sentimentFilter, setSentimentFilter] = useState<"all" | "positive" | "negative" | "neutral">("all");
  const [confidenceThreshold, setConfidenceThreshold] = useState(0);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);

  const [metrics, setMetrics] = useState({
    uptime_seconds: 0,
    total_sessions: 0,
    total_articles: 0,
    total_alert_events: 0,
    total_watchlist_items: 0,
    scheduler_interval_seconds: 0,
  });

  const [demoToken, setDemoToken] = useState("");
  const [demoUser, setDemoUser] = useState("analyst");
  const [aiMlProfile, setAiMlProfile] = useState<AiMlProfile | null>(null);
  const [demoPassword, setDemoPassword] = useState("analyst123");
  const [status, setStatus] = useState("Ready");

  const selectedTimelinePoint = useMemo(() => timeline[timelineIndex], [timeline, timelineIndex]);

  const loadAll = async () => {
    setStatus("Loading data...");
    const [watchData, rulesData, eventData, trendData, reliabilityData, clusterData, entityData, anomalyData, metricData, historyData, aiMlData] =
      await Promise.all([
        fetchWatchlist(),
        fetchAlertRules(),
        fetchAlertEvents(20),
        fetchTrends(14),
        fetchSourceReliability(30),
        fetchTopicClusters(14),
        fetchEntities(),
        fetchAnomalies(30),
        fetchMetrics(),
        fetchHistory(),
        fetchAiMlProfile(),
      ]);

    setWatchlist(watchData.items);
    setRules(rulesData.items);
    setEvents(eventData.items);
    setTimeline(trendData.sentiment_timeline);
    setTimelineIndex(Math.max(trendData.sentiment_timeline.length - 1, 0));
    setSourceReliability(reliabilityData.items);
    setClusters(clusterData.items);
    setEntities(entityData.items);
    setAnomalies(anomalyData.items);
    setMetrics(metricData);
    setAiMlProfile(aiMlData);

    const latest = historyData.sessions[0];
    if (latest) {
      setLatestSessionId(latest.session_id);
      const articleRes = await fetchSessionArticles(latest.session_id, { page: 1, pageSize: 120 });
      setFilteredArticles(articleRes.items);
    } else {
      setLatestSessionId("");
      setFilteredArticles([]);
    }

    setStatus("Loaded");
  };

  useEffect(() => {
    void loadAll();
  }, []);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/api/ws/live");
    ws.onmessage = (event) => {
      const payload = JSON.parse(event.data) as {
        total_sessions: number;
        total_articles: number;
        total_alert_events: number;
      };
      setMetrics((prev) => ({
        ...prev,
        total_sessions: payload.total_sessions,
        total_articles: payload.total_articles,
        total_alert_events: payload.total_alert_events,
      }));
    };
    ws.onerror = () => {
      setStatus("Live feed unavailable, using polling data.");
    };
    return () => ws.close();
  }, []);

  const handleAddWatch = async (e: FormEvent) => {
    e.preventDefault();
    await addWatchlistItem(watchKeyword, watchInterval);
    const watchData = await fetchWatchlist();
    setWatchlist(watchData.items);
    setStatus("Watchlist item added.");
  };

  const handleAddRule = async (e: FormEvent) => {
    e.preventDefault();
    await addAlertRule(alertName, alertMetric, alertThreshold);
    setRules((await fetchAlertRules()).items);
    setStatus("Alert rule created.");
  };

  const handleEvaluateAlerts = async () => {
    await evaluateAlerts();
    setEvents((await fetchAlertEvents(30)).items);
    setStatus("Alerts evaluated.");
  };

  const handleCompare = async () => {
    const keywords = compareInput
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 1);
    const response = await compareKeywords(keywords);
    setCompareRows(response.items);
    setStatus("Comparison ready.");
  };

  const handleGenerateReport = async () => {
    if (!latestSessionId) return;
    const report = await fetchSessionReport(latestSessionId);
    setReportMarkdown(report.report_markdown);
    setStatus("Report generated.");
  };

  const handleExportReport = () => {
    const blob = new Blob([reportMarkdown || "No report generated"], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `session-report-${latestSessionId || "latest"}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleRunWatchlist = async () => {
    await runWatchlistNow();
    await loadAll();
    setStatus("Scheduled watchlist run completed.");
  };

  const handleDemoLogin = async () => {
    const token = await loginDemo(demoUser, demoPassword);
    setDemoToken(token.access_token);
    setRole("analyst");
    setStatus("Authenticated as analyst.");
  };

  const filteredRows = useMemo(() => {
    return filteredArticles.filter((article) => {
      if (sentimentFilter !== "all" && article.sentiment_label !== sentimentFilter) return false;
      if ((article.confidence_score ?? 0) < confidenceThreshold) return false;
      if (sourceFilter && !article.source.toLowerCase().includes(sourceFilter.toLowerCase())) return false;

      if (dateFrom && article.published_at) {
        const articleTime = new Date(article.published_at).getTime();
        if (articleTime < new Date(dateFrom).getTime()) return false;
      }
      if (dateTo && article.published_at) {
        const articleTime = new Date(article.published_at).getTime();
        if (articleTime > new Date(dateTo).getTime()) return false;
      }

      return true;
    });
  }, [filteredArticles, sentimentFilter, confidenceThreshold, sourceFilter, dateFrom, dateTo]);

  return (
    <section className="space-y-6">
        <AiMlStatusPanel profile={aiMlProfile} />

        <WorkbenchHeader role={role} metrics={metrics} status={status} />

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <AuthPanel
            demoUser={demoUser}
            demoPassword={demoPassword}
            demoToken={demoToken}
            setDemoUser={setDemoUser}
            setDemoPassword={setDemoPassword}
            setRole={setRole}
            handleDemoLogin={handleDemoLogin}
          />

          <NotificationPanel events={events} onEvaluate={handleEvaluateAlerts} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <WatchlistPanel
            watchKeyword={watchKeyword}
            watchInterval={watchInterval}
            watchlist={watchlist}
            setWatchKeyword={setWatchKeyword}
            setWatchInterval={setWatchInterval}
            onSubmit={handleAddWatch}
            onRunNow={handleRunWatchlist}
            onRefresh={() => void loadAll()}
            onRemove={(watchlistId) => {
              void deleteWatchlistItem(watchlistId).then(loadAll);
            }}
          />

          <AlertEnginePanel
            alertName={alertName}
            alertMetric={alertMetric}
            alertThreshold={alertThreshold}
            rules={rules}
            setAlertName={setAlertName}
            setAlertMetric={setAlertMetric}
            setAlertThreshold={setAlertThreshold}
            onSubmit={handleAddRule}
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <ComparePanel compareInput={compareInput} setCompareInput={setCompareInput} compareRows={compareRows} onCompare={handleCompare} />

          <ReportPanel
            latestSessionId={latestSessionId}
            reportMarkdown={reportMarkdown}
            onGenerate={handleGenerateReport}
            onExportMd={handleExportReport}
            onExportPdf={() => window.print()}
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <SourceTrustPanel sourceReliability={sourceReliability} />
          <EntityClustersPanel entities={entities} clusters={clusters} />
          <TimelinePlaybackPanel
            timelineLength={timeline.length}
            timelineIndex={timelineIndex}
            setTimelineIndex={setTimelineIndex}
            selectedPoint={selectedTimelinePoint}
          />
        </div>

        <AdvancedFiltersPanel
          sourceFilter={sourceFilter}
          setSourceFilter={setSourceFilter}
          sentimentFilter={sentimentFilter}
          setSentimentFilter={setSentimentFilter}
          confidenceThreshold={confidenceThreshold}
          setConfidenceThreshold={setConfidenceThreshold}
          dateFrom={dateFrom}
          setDateFrom={setDateFrom}
          dateTo={dateTo}
          setDateTo={setDateTo}
          filteredRows={filteredRows}
        />

        <AnalystActionPanel role={role} events={events} anomalies={anomalies} />
    </section>
  );
}
