"use client";

import { useEffect, useMemo, useState } from "react";

interface PageFeaturePackProps {
  pageKey: string;
  pageTitle: string;
  titleSuffix?: string;
  hideHeading?: boolean;
  notePlaceholder?: string;
  defaultAccent?: "blue" | "green" | "orange";
  defaultFilter?: string;
  filterOptions?: string[];
}

interface FeatureState {
  quickNote: string;
  compactMode: boolean;
  autoRefresh: boolean;
  focusMode: boolean;
  bookmarked: boolean;
  visitCount: number;
  timerSeconds: number;
  accent: "blue" | "green" | "orange";
  quickFilter: string;
}

const defaultState: FeatureState = {
  quickNote: "",
  compactMode: false,
  autoRefresh: false,
  focusMode: false,
  bookmarked: false,
  visitCount: 0,
  timerSeconds: 0,
  accent: "blue",
  quickFilter: "all",
};

export function PageFeaturePack({
  pageKey,
  pageTitle,
  titleSuffix,
  hideHeading = false,
  notePlaceholder = "Write a short note",
  defaultAccent = "blue",
  defaultFilter = "all",
  filterOptions = ["all", "positive", "negative", "neutral"],
}: PageFeaturePackProps) {
  const storageKey = `page-feature-pack:${pageKey}`;
  const [state, setState] = useState<FeatureState>({
    ...defaultState,
    accent: defaultAccent,
    quickFilter: defaultFilter,
  });
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as FeatureState;
        setState(parsed);
      } catch {
        setState({
          ...defaultState,
          accent: defaultAccent,
          quickFilter: defaultFilter,
        });
      }
    }
  }, [storageKey, defaultAccent, defaultFilter]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }, [state, storageKey]);

  useEffect(() => {
    setState((prev) => ({ ...prev, visitCount: prev.visitCount + 1 }));
  }, []);

  useEffect(() => {
    if (!timerRunning) {
      return;
    }
    const timer = window.setInterval(() => {
      setState((prev) => ({ ...prev, timerSeconds: prev.timerSeconds + 1 }));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [timerRunning]);

  const accentClass = useMemo(() => {
    if (state.accent === "green") return "border-green-500";
    if (state.accent === "orange") return "border-orange-500";
    return "border-blue-500";
  }, [state.accent]);

  const exportSnapshot = () => {
    const payload = {
      page: pageTitle,
      createdAt: new Date().toISOString(),
      state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${pageKey}-feature-pack.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyPageLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard can fail on non-secure context.
    }
  };

  const cycleAccent = () => {
    setState((prev) => ({
      ...prev,
      accent: prev.accent === "blue" ? "green" : prev.accent === "green" ? "orange" : "blue",
    }));
  };

  return (
    <section className={`mt-8 rounded-2xl border bg-panel p-5 ${accentClass}`}>
      <div className="mb-4 flex items-center justify-between">
        {!hideHeading ? <h2 className="text-lg font-semibold">Workspace Utilities{titleSuffix ? ` - ${titleSuffix}` : ""}</h2> : <span />}
        <span className="text-xs text-muted">Page visits: {state.visitCount}</span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">1. Quick Note</p>
          <textarea
            value={state.quickNote}
            onChange={(e) => setState((prev) => ({ ...prev, quickNote: e.target.value }))}
            placeholder={notePlaceholder}
            className="ui-textarea mt-2 h-20"
          />
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">2. Compact Mode</p>
          <button
            onClick={() => setState((prev) => ({ ...prev, compactMode: !prev.compactMode }))}
            className="ui-btn mt-2 w-full bg-accent text-[#4b3935]"
          >
            {state.compactMode ? "Enabled" : "Disabled"}
          </button>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">3. Auto Refresh</p>
          <button
            onClick={() => setState((prev) => ({ ...prev, autoRefresh: !prev.autoRefresh }))}
            className="ui-btn mt-2 w-full border border-border"
          >
            {state.autoRefresh ? "On" : "Off"}
          </button>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">4. Focus Mode</p>
          <button
            onClick={() => setState((prev) => ({ ...prev, focusMode: !prev.focusMode }))}
            className="ui-btn mt-2 w-full border border-border"
          >
            {state.focusMode ? "On" : "Off"}
          </button>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">5. Bookmark Page</p>
          <button
            onClick={() => setState((prev) => ({ ...prev, bookmarked: !prev.bookmarked }))}
            className="ui-btn mt-2 w-full border border-border"
          >
            {state.bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">6. Session Timer</p>
          <p className="mt-2 text-sm">{state.timerSeconds}s</p>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => setTimerRunning((prev) => !prev)}
              className="ui-btn border border-border px-2 py-1 text-xs"
            >
              {timerRunning ? "Pause" : "Start"}
            </button>
            <button
              onClick={() => setState((prev) => ({ ...prev, timerSeconds: 0 }))}
              className="ui-btn border border-border px-2 py-1 text-xs"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">7. Quick Filter</p>
          <select
            value={state.quickFilter}
            onChange={(e) => setState((prev) => ({ ...prev, quickFilter: e.target.value }))}
            className="ui-select mt-2"
          >
            {filterOptions.map((option) => (
              <option key={option} value={option}>
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">8. Accent Switcher</p>
          <button onClick={cycleAccent} className="ui-btn mt-2 w-full border border-border">
            Accent: {state.accent}
          </button>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">9. Copy Page Link</p>
          <button onClick={copyPageLink} className="ui-btn mt-2 w-full border border-border">
            Copy Link
          </button>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">10. Export Snapshot</p>
          <button onClick={exportSnapshot} className="ui-btn mt-2 w-full border border-border">
            Export JSON
          </button>
        </div>
      </div>
    </section>
  );
}
