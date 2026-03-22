"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { fetchTrends } from "@/lib/api";
import {
  anim02FadeDown,
  anim07StaggerContainer,
  anim08CardLift,
  anim11Pop,
  anim18FloatIn,
  anim24WaveIn,
} from "@/lib/animations";

export default function TrendsPage() {
  const [loading, setLoading] = useState(false);
  const [days, setDays] = useState(7);
  const [keywords, setKeywords] = useState<Record<string, number>>({});
  const [topSources, setTopSources] = useState<Record<string, number>>({});
  const [timeline, setTimeline] = useState<Array<{ date: string; positive: number; neutral: number; negative: number }>>([]);

  const load = async (windowDays: number) => {
    setLoading(true);
    try {
      const res = await fetchTrends(windowDays);
      setKeywords(res.trending_keywords);
      setTopSources(res.top_sources);
      setTimeline(res.sentiment_timeline);
    } finally {
      setLoading(false);
    }
  };

  const keywordData = useMemo(
    () =>
      Object.entries(keywords)
        .slice(0, 10)
        .map(([keyword, count]) => ({ keyword, count })),
    [keywords],
  );

  const sentimentLine = useMemo(
    () => timeline.map((x) => ({ label: x.date.slice(5), positive: x.positive, neutral: x.neutral, negative: x.negative })),
    [timeline],
  );

  useEffect(() => {
    void load(days);
  }, []);

  return (
    <motion.section variants={anim07StaggerContainer} initial="hidden" animate="show" className="space-y-6">
        <motion.div variants={anim02FadeDown} className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-[var(--font-headline)] text-3xl">Trends</h1>
            <p className="mt-2 text-sm text-muted">Keyword frequency and sentiment distribution over time.</p>
          </div>
          <div className="flex items-center gap-2">
            <select value={days} onChange={(e: ChangeEvent<HTMLSelectElement>) => setDays(Number(e.target.value))} className="ui-select w-auto min-w-[120px]">
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
            </select>
            <button onClick={() => void load(days)} className="ui-btn rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-[#4b3935]">
              {loading ? "Loading..." : "Refresh Trends"}
            </button>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <motion.div variants={anim08CardLift} className="rounded-2xl border border-border bg-panel p-5">
            <h2 className="text-lg">Keyword Frequency</h2>
            <div className="mt-4 h-[280px]">
              <ResponsiveContainer>
                <BarChart data={keywordData}>
                  <XAxis dataKey="keyword" stroke="#7A615C" />
                  <YAxis stroke="#7A615C" />
                  <Tooltip contentStyle={{ background: "#11161d", border: "1px solid rgba(255,255,255,0.08)" }} />
                  <Bar dataKey="count" fill="#19c37d" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div variants={anim11Pop} className="rounded-2xl border border-border bg-panel p-5">
            <h2 className="text-lg">Sentiment Distribution Timeline</h2>
            <div className="mt-4 h-[280px]">
              <ResponsiveContainer>
                <LineChart data={sentimentLine}>
                  <XAxis dataKey="label" stroke="#7A615C" />
                  <YAxis stroke="#7A615C" />
                  <Tooltip contentStyle={{ background: "#11161d", border: "1px solid rgba(255,255,255,0.08)" }} />
                  <Line dataKey="positive" stroke="#19c37d" strokeWidth={2} />
                  <Line dataKey="neutral" stroke="#d8bf9a" strokeWidth={2} />
                  <Line dataKey="negative" stroke="#ff6b6b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        <motion.div variants={anim24WaveIn} className="mt-8 rounded-2xl border border-border bg-panel p-5">
          <h2 className="text-lg">Trending Topics List</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {keywordData.map((item) => (
              <span key={item.keyword} className="rounded-full border border-border bg-[#121820] px-3 py-1 text-xs text-muted">
                {item.keyword} ({item.count})
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div variants={anim18FloatIn} className="mt-6 rounded-2xl border border-border bg-panel p-5">
          <h2 className="text-lg">Top Sources</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.entries(topSources).map(([source, count]) => (
              <span key={source} className="rounded-full border border-border bg-[#121820] px-3 py-1 text-xs text-muted">
                {source} ({count})
              </span>
            ))}
          </div>
        </motion.div>

      </motion.section>
  );
}
