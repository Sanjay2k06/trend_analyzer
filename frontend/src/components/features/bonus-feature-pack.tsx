"use client";

import { useEffect, useMemo, useState } from "react";

interface BonusFeaturePackProps {
  pageKey: string;
  pageTitle: string;
}

interface BonusState {
  fontScale: number;
  density: "comfortable" | "compact";
  rememberScroll: boolean;
  reaction: string;
  colorAssist: boolean;
  calcA: number;
  calcB: number;
  goal: number;
  soundAlerts: boolean;
  tipIndex: number;
}

const defaultBonusState: BonusState = {
  fontScale: 100,
  density: "comfortable",
  rememberScroll: false,
  reaction: "None",
  colorAssist: false,
  calcA: 0,
  calcB: 0,
  goal: 50,
  soundAlerts: false,
  tipIndex: 0,
};

const tips = [
  "Use filters first, then sort for faster insight.",
  "Save searches before switching pages.",
  "Export results after each major run.",
  "Compare at least two keywords before concluding.",
  "Check source reliability with sentiment results.",
];

export function BonusFeaturePack({ pageKey, pageTitle }: BonusFeaturePackProps) {
  const storageKey = `bonus-feature-pack:${pageKey}`;
  const scrollKey = `bonus-scroll:${pageKey}`;
  const [state, setState] = useState<BonusState>(defaultBonusState);

  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      try {
        setState(JSON.parse(raw) as BonusState);
      } catch {
        setState(defaultBonusState);
      }
    }
  }, [storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }, [state, storageKey]);

  useEffect(() => {
    if (state.rememberScroll) {
      localStorage.setItem(scrollKey, String(window.scrollY));
    }
  }, [state.rememberScroll, scrollKey]);

  useEffect(() => {
    if (!state.colorAssist) {
      document.body.classList.remove("bonus-color-assist");
      return;
    }
    document.body.classList.add("bonus-color-assist");

    return () => {
      document.body.classList.remove("bonus-color-assist");
    };
  }, [state.colorAssist]);

  const calcResult = useMemo(() => state.calcA + state.calcB, [state.calcA, state.calcB]);

  const restoreScroll = () => {
    const value = Number(localStorage.getItem(scrollKey) || 0);
    window.scrollTo({ top: value, behavior: "smooth" });
  };

  const nextTip = () => {
    setState((prev) => ({ ...prev, tipIndex: (prev.tipIndex + 1) % tips.length }));
  };

  const resetAll = () => {
    setState(defaultBonusState);
    localStorage.removeItem(storageKey);
  };

  return (
    <section className="mt-8 rounded-2xl border border-border bg-panel p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Advanced Utilities - {pageTitle}</h2>
        <button onClick={resetAll} className="rounded-md border border-border px-3 py-1 text-xs">
          Reset Pack
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">1. Font Scale</p>
          <input
            type="range"
            min={80}
            max={130}
            step={5}
            value={state.fontScale}
            onChange={(e) => setState((prev) => ({ ...prev, fontScale: Number(e.target.value) }))}
            className="mt-2 w-full"
          />
          <p className="mt-1 text-xs">{state.fontScale}%</p>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">2. Density</p>
          <select
            value={state.density}
            onChange={(e) => setState((prev) => ({ ...prev, density: e.target.value as BonusState["density"] }))}
            className="ui-select mt-2"
          >
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">3. Scroll Memory</p>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => setState((prev) => ({ ...prev, rememberScroll: !prev.rememberScroll }))}
              className="ui-btn border border-border px-2 py-1 text-xs"
            >
              {state.rememberScroll ? "Enabled" : "Disabled"}
            </button>
            <button onClick={restoreScroll} className="ui-btn border border-border px-2 py-1 text-xs">
              Restore
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">4. Quick Reaction</p>
          <div className="mt-2 flex gap-2 text-lg">
            {["👍", "🔥", "💡", "✅"].map((emoji) => (
              <button key={emoji} onClick={() => setState((prev) => ({ ...prev, reaction: emoji }))}>
                {emoji}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs">Selected: {state.reaction}</p>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">5. Color Assist</p>
          <button
            onClick={() => setState((prev) => ({ ...prev, colorAssist: !prev.colorAssist }))}
            className="ui-btn mt-2 w-full border border-border"
          >
            {state.colorAssist ? "On" : "Off"}
          </button>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">6. Quick Calculator</p>
          <div className="mt-2 flex gap-2">
            <input
              type="number"
              value={state.calcA}
              onChange={(e) => setState((prev) => ({ ...prev, calcA: Number(e.target.value) }))}
              className="ui-input"
            />
            <input
              type="number"
              value={state.calcB}
              onChange={(e) => setState((prev) => ({ ...prev, calcB: Number(e.target.value) }))}
              className="ui-input"
            />
          </div>
          <p className="mt-1 text-xs">Sum: {calcResult}</p>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">7. Progress Goal</p>
          <input
            type="range"
            min={0}
            max={100}
            value={state.goal}
            onChange={(e) => setState((prev) => ({ ...prev, goal: Number(e.target.value) }))}
            className="mt-2 w-full"
          />
          <p className="mt-1 text-xs">Goal: {state.goal}%</p>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">8. Sound Alerts</p>
          <button
            onClick={() => setState((prev) => ({ ...prev, soundAlerts: !prev.soundAlerts }))}
            className="ui-btn mt-2 w-full border border-border"
          >
            {state.soundAlerts ? "Enabled" : "Disabled"}
          </button>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">9. Smart Tip</p>
          <p className="mt-2 text-xs leading-relaxed">{tips[state.tipIndex]}</p>
          <button onClick={nextTip} className="ui-btn mt-2 border border-border px-2 py-1 text-xs">
            Next Tip
          </button>
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">10. Snapshot Label</p>
          <p className="mt-2 text-xs">{pageTitle}#{pageKey}</p>
          <p className="mt-1 text-xs text-muted">Track this identifier in exports.</p>
        </div>
      </div>
    </section>
  );
}
