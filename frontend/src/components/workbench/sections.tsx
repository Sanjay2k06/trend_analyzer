import { AlertEvent, AlertRule, AnomalyItem, Article, CompareItem, EntityItem, SourceReliabilityItem, TopicClusterItem, WatchlistItem, AiMlProfile } from "@/lib/types";
import type { FormEvent } from "react";

type Role = "viewer" | "analyst";

type Metrics = {
  uptime_seconds: number;
  total_sessions: number;
  total_articles: number;
  total_alert_events: number;
  total_watchlist_items: number;
  scheduler_interval_seconds: number;
};

function severityClass(severity: string): string {
  if (severity === "critical") return "bg-red-500/20 text-red-200 border-red-500/40";
  if (severity === "warning") return "bg-amber-500/20 text-amber-200 border-amber-500/40";
  return "bg-blue-500/20 text-blue-100 border-blue-500/30";
}

function reliabilityClass(level: "low" | "medium" | "high"): string {
  if (level === "high") return "bg-emerald-500/20 text-emerald-100";
  if (level === "medium") return "bg-amber-500/20 text-amber-100";
  return "bg-red-500/20 text-red-100";
}

export function WorkbenchHeader({ role, metrics, status }: { role: Role; metrics: Metrics; status: string }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h1 className="font-[var(--font-headline)] text-2xl font-bold text-text">Operations Workbench</h1>
      <p className="mt-2 text-sm text-text">
        Unified workspace with watchlist automation, alerts, comparison, source trust, advanced filters, action feed, and report export.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-border/20 bg-panel/30 p-3 text-sm text-text">Role View: <span className="font-semibold">{role}</span></div>
        <div className="rounded-xl border border-border/20 bg-panel/30 p-3 text-sm text-text">Sessions: <span className="font-semibold">{metrics.total_sessions}</span></div>
        <div className="rounded-xl border border-border/20 bg-panel/30 p-3 text-sm text-text">Articles: <span className="font-semibold">{metrics.total_articles}</span></div>
        <div className="rounded-xl border border-border/20 bg-panel/30 p-3 text-sm text-text">Alerts: <span className="font-semibold">{metrics.total_alert_events}</span></div>
      </div>
      <p className="mt-3 text-xs text-text">Status: {status}</p>
    </div>
  );
}

export function AuthPanel(props: {
  demoUser: string;
  demoPassword: string;
  demoToken: string;
  setDemoUser: (value: string) => void;
  setDemoPassword: (value: string) => void;
  setRole: (role: Role) => void;
  handleDemoLogin: () => void;
}) {
  const { demoUser, demoPassword, demoToken, setDemoUser, setDemoPassword, setRole, handleDemoLogin } = props;
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Auth and Role-Based View</h2>
      <div className="mt-3 grid gap-2 md:grid-cols-3">
        <input className="ui-input" value={demoUser} onChange={(e) => setDemoUser(e.target.value)} placeholder="username" />
        <input className="ui-input" type="password" value={demoPassword} onChange={(e) => setDemoPassword(e.target.value)} placeholder="password" />
        <button className="ui-btn bg-accent text-[#4b3935]" onClick={handleDemoLogin}>Login Demo</button>
      </div>
      <div className="mt-3 flex gap-2">
        <button className="ui-btn" onClick={() => setRole("viewer")}>Viewer</button>
        <button className="ui-btn" onClick={() => setRole("analyst")}>Analyst</button>
      </div>
      <p className="mt-2 text-xs text-text">Token: {demoToken ? `${demoToken.slice(0, 18)}...` : "not logged in"}</p>
    </div>
  );
}

export function NotificationPanel({ events, onEvaluate }: { events: AlertEvent[]; onEvaluate: () => void }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Notification Center</h2>
      <button className="ui-btn mt-3" onClick={onEvaluate}>Evaluate Alert Rules</button>
      <div className="mt-3 max-h-56 space-y-2 overflow-auto">
        {events.map((event) => (
          <div key={event.event_id} className={`rounded-lg border p-2 text-sm text-text ${severityClass(event.severity)}`}>
            <p className="font-semibold text-text">{event.event_type}</p>
            <p className="text-text">{event.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WatchlistPanel(props: {
  watchKeyword: string;
  watchInterval: number;
  watchlist: WatchlistItem[];
  setWatchKeyword: (value: string) => void;
  setWatchInterval: (value: number) => void;
  onSubmit: (e: FormEvent) => void;
  onRunNow: () => void;
  onRefresh: () => void;
  onRemove: (watchlistId: string) => void;
}) {
  const { watchKeyword, watchInterval, watchlist, setWatchKeyword, setWatchInterval, onSubmit, onRunNow, onRefresh, onRemove } = props;
  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Watchlist Panel and Scheduled Jobs</h2>
      <div className="mt-3 grid gap-2 md:grid-cols-3">
        <input className="ui-input" value={watchKeyword} onChange={(e) => setWatchKeyword(e.target.value)} placeholder="keyword" />
        <input className="ui-input" type="number" min={5} value={watchInterval} onChange={(e) => setWatchInterval(Number(e.target.value))} />
        <button type="submit" className="ui-btn bg-accent text-[#4b3935]">Add Watch</button>
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" className="ui-btn" onClick={onRunNow}>Run Now</button>
        <button type="button" className="ui-btn" onClick={onRefresh}>Refresh</button>
      </div>
      <div className="mt-3 space-y-2">
        {watchlist.map((item) => (
          <div key={item.watchlist_id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm text-text">
            <span>{item.keyword} every {item.interval_minutes}m</span>
            <button type="button" className="ui-btn" onClick={() => onRemove(item.watchlist_id)}>Remove</button>
          </div>
        ))}
      </div>
    </form>
  );
}

export function AlertEnginePanel(props: {
  alertName: string;
  alertMetric: "negative_ratio" | "volume_spike" | "polarity_shift";
  alertThreshold: number;
  rules: AlertRule[];
  setAlertName: (value: string) => void;
  setAlertMetric: (value: "negative_ratio" | "volume_spike" | "polarity_shift") => void;
  setAlertThreshold: (value: number) => void;
  onSubmit: (e: FormEvent) => void;
}) {
  const { alertName, alertMetric, alertThreshold, rules, setAlertName, setAlertMetric, setAlertThreshold, onSubmit } = props;
  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Alert Engine</h2>
      <div className="mt-3 grid gap-2 md:grid-cols-3">
        <input className="ui-input" value={alertName} onChange={(e) => setAlertName(e.target.value)} placeholder="rule name" />
        <select className="ui-select" value={alertMetric} onChange={(e) => setAlertMetric(e.target.value as "negative_ratio" | "volume_spike" | "polarity_shift")}>
          <option value="negative_ratio">negative_ratio</option>
          <option value="volume_spike">volume_spike</option>
          <option value="polarity_shift">polarity_shift</option>
        </select>
        <input className="ui-input" type="number" step="0.01" value={alertThreshold} onChange={(e) => setAlertThreshold(Number(e.target.value))} />
      </div>
      <button type="submit" className="ui-btn mt-3 bg-accent text-[#4b3935]">Add Rule</button>
      <div className="mt-3 space-y-2 text-sm">
        {rules.map((rule) => (
          <div key={rule.rule_id} className="rounded-lg border border-border px-3 py-2 text-text">
            {`${rule.name} - ${rule.metric} threshold ${rule.threshold}`}
          </div>
        ))}
      </div>
    </form>
  );
}

export function ComparePanel({ compareInput, setCompareInput, compareRows, onCompare }: {
  compareInput: string;
  setCompareInput: (value: string) => void;
  compareRows: CompareItem[];
  onCompare: () => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Compare Mode</h2>
      <div className="mt-3 flex gap-2">
        <input className="ui-input" value={compareInput} onChange={(e) => setCompareInput(e.target.value)} placeholder="openai, google" />
        <button className="ui-btn" onClick={onCompare}>Compare</button>
      </div>
      <div className="mt-3 space-y-2 text-sm">
        {compareRows.map((row) => (
          <div key={row.keyword} className="rounded-lg border border-border px-3 py-2 text-text">
            {row.keyword}: score {row.score} ({row.positive} positive / {row.negative} negative)
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReportPanel({ latestSessionId, reportMarkdown, onGenerate, onExportMd, onExportPdf }: {
  latestSessionId: string;
  reportMarkdown: string;
  onGenerate: () => void;
  onExportMd: () => void;
  onExportPdf: () => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Report Service and PDF Export</h2>
      <div className="mt-3 flex gap-2">
        <button className="ui-btn" onClick={onGenerate} disabled={!latestSessionId}>Generate Session Report</button>
        <button className="ui-btn" onClick={onExportMd} disabled={!reportMarkdown}>Download Markdown</button>
        <button className="ui-btn" onClick={onExportPdf} disabled={!reportMarkdown}>Export PDF</button>
      </div>
      <pre className="mt-3 max-h-48 overflow-auto rounded-lg border border-border p-3 text-xs text-text">{reportMarkdown || "No report generated."}</pre>
    </div>
  );
}

export function SourceTrustPanel({ sourceReliability }: { sourceReliability: SourceReliabilityItem[] }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Source Trust Badges</h2>
      <div className="mt-3 space-y-2 text-sm">
        {sourceReliability.map((source) => (
          <div key={source.source} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-text">
            <span>{source.source}</span>
            <span className={`rounded px-2 py-1 text-xs ${reliabilityClass(source.badge)}`}>{source.badge} {source.reliability_score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EntityClustersPanel({ entities, clusters }: { entities: EntityItem[]; clusters: TopicClusterItem[] }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Entity Extraction and Topic Clusters</h2>
      <p className="mt-2 text-xs font-semibold text-text">Entities</p>
      <div className="mt-2 max-h-24 overflow-auto text-sm text-text">
        {entities.slice(0, 8).map((entity) => (
          <div key={entity.entity} className="rounded px-2 py-1">{entity.entity} ({entity.mentions})</div>
        ))}
      </div>
      <p className="mt-3 text-xs font-semibold text-text">Clusters</p>
      <div className="mt-2 max-h-24 overflow-auto text-sm text-text">
        {clusters.slice(0, 6).map((cluster) => (
          <div key={cluster.cluster} className="rounded px-2 py-1">{cluster.cluster} ({cluster.size})</div>
        ))}
      </div>
    </div>
  );
}

export function TimelinePlaybackPanel(props: {
  timelineLength: number;
  timelineIndex: number;
  setTimelineIndex: (value: number) => void;
  selectedPoint?: { date: string; positive: number; negative: number; neutral: number };
}) {
  const { timelineLength, timelineIndex, setTimelineIndex, selectedPoint } = props;
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Timeline Playback</h2>
      <input
        type="range"
        min={0}
        max={Math.max(timelineLength - 1, 0)}
        value={timelineIndex}
        onChange={(e) => setTimelineIndex(Number(e.target.value))}
        className="mt-3 w-full"
      />
      <div className="mt-3 text-sm text-text">
        <p><span className="font-semibold">Date:</span> {selectedPoint?.date || "-"}</p>
        <p><span className="font-semibold">Positive:</span> {selectedPoint?.positive ?? 0}</p>
        <p><span className="font-semibold">Negative:</span> {selectedPoint?.negative ?? 0}</p>
        <p><span className="font-semibold">Neutral:</span> {selectedPoint?.neutral ?? 0}</p>
      </div>
    </div>
  );
}

export function AdvancedFiltersPanel(props: {
  sourceFilter: string;
  setSourceFilter: (value: string) => void;
  sentimentFilter: "all" | "positive" | "negative" | "neutral";
  setSentimentFilter: (value: "all" | "positive" | "negative" | "neutral") => void;
  confidenceThreshold: number;
  setConfidenceThreshold: (value: number) => void;
  dateFrom: string;
  setDateFrom: (value: string) => void;
  dateTo: string;
  setDateTo: (value: string) => void;
  filteredRows: Article[];
}) {
  const {
    sourceFilter,
    setSourceFilter,
    sentimentFilter,
    setSentimentFilter,
    confidenceThreshold,
    setConfidenceThreshold,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    filteredRows,
  } = props;

  return (
    <div className="mt-6 rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Advanced Filters</h2>
      <div className="mt-3 grid gap-2 md:grid-cols-5">
        <input className="ui-input" placeholder="source contains" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} />
        <select className="ui-select" value={sentimentFilter} onChange={(e) => setSentimentFilter(e.target.value as "all" | "positive" | "negative" | "neutral")}>
          <option value="all">all</option>
          <option value="positive">positive</option>
          <option value="negative">negative</option>
          <option value="neutral">neutral</option>
        </select>
        <input className="ui-input" type="number" min={0} max={1} step="0.01" value={confidenceThreshold} onChange={(e) => setConfidenceThreshold(Number(e.target.value))} />
        <input className="ui-input" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <input className="ui-input" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
      </div>
      <div className="mt-3 max-h-56 overflow-auto rounded-lg border border-border">
        <table className="min-w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-text bg-panel/50">
            <tr>
              <th className="px-3 py-2">Title</th>
              <th className="px-3 py-2">Source</th>
              <th className="px-3 py-2">Sentiment</th>
              <th className="px-3 py-2">Confidence</th>
            </tr>
          </thead>
          <tbody className="text-text">
            {filteredRows.slice(0, 100).map((article, idx) => (
              <tr key={`${article.url}-${idx}`} className="border-t border-border">
                <td className="px-3 py-2">{article.title}</td>
                <td className="px-3 py-2">{article.source}</td>
                <td className="px-3 py-2">{article.sentiment_label || "neutral"}</td>
                <td className="px-3 py-2">{(article.confidence_score || 0).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AnalystActionPanel({ role, events, anomalies }: { role: Role; events: AlertEvent[]; anomalies: AnomalyItem[] }) {
  if (role !== "analyst") return null;

  return (
    <div className="mt-6 rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text mb-3">Action Feed and Anomaly Detection</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-border p-3">
          <p className="text-sm font-semibold text-text">Action Feed</p>
          <div className="mt-2 max-h-40 overflow-auto text-sm text-text">
            {events.slice(0, 8).map((event) => (
              <div key={event.event_id} className="mb-2 rounded border border-border px-2 py-1">
                {event.message}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-sm font-semibold text-text">Anomalies</p>
          <div className="mt-2 max-h-40 overflow-auto text-sm text-text">
            {anomalies.map((anomaly) => (
              <div key={anomaly.date} className="mb-2 rounded border border-border px-2 py-1">
                {anomaly.date}: {anomaly.article_count} (z {anomaly.z_score})
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AiMlStatusPanel({ profile }: { profile: AiMlProfile | null }) {
  if (!profile) {
    return (
      <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-text mb-3">AI/ML Model Status</h2>
        <p className="mt-3 text-sm text-text">Loading model information...</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-text">AI/ML Model Status</h2>
        <div className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
          profile.ai_ml_enabled && profile.model_loaded 
            ? "bg-emerald-500/20 text-emerald-700" 
            : "bg-red-500/20 text-red-700"
        }`}>
          <span className={`h-2 w-2 rounded-full ${
            profile.ai_ml_enabled && profile.model_loaded ? "bg-emerald-500" : "bg-red-500"
          }`} />
          {profile.ai_ml_enabled && profile.model_loaded ? "ONLINE" : "OFFLINE"}
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-border/20 bg-panel/30 p-3">
          <p className="text-xs font-semibold text-text">Task</p>
          <p className="mt-1 font-semibold text-sm text-text">{profile.task}</p>
        </div>
        <div className="rounded-lg border border-border/20 bg-panel/30 p-3">
          <p className="text-xs font-semibold text-text">Framework</p>
          <p className="mt-1 font-semibold text-sm text-text">{profile.framework}</p>
        </div>
        <div className="rounded-lg border border-border/20 bg-panel/30 p-3">
          <p className="text-xs font-semibold text-text">Backend</p>
          <p className="mt-1 font-semibold text-sm text-text">{profile.backend}</p>
        </div>
        <div className="rounded-lg border border-border/20 bg-panel/30 p-3">
          <p className="text-xs font-semibold text-text">Model Loaded</p>
          <p className="mt-1 font-semibold text-sm text-text">{profile.model_loaded ? "Yes" : "No"}</p>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-border/20 bg-panel/30 p-3">
        <p className="text-xs font-semibold text-text">Model Name</p>
        <p className="mt-1 font-mono text-xs break-all text-text">{profile.model_name}</p>
      </div>
    </div>
  );
}
