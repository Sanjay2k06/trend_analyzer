"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import { fetchOverview } from "@/lib/api";
import {
  anim01FadeUp,
  anim03FadeLeft,
  anim05ScaleIn,
  anim07StaggerContainer,
} from "@/lib/animations";

interface HeroStats {
  totalSessions: number;
  totalArticles: number;
  positive: number;
  negative: number;
  neutral: number;
}

export function HeroSection() {
  const [stats, setStats] = useState<HeroStats | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const overview = await fetchOverview();
        setStats({
          totalSessions: overview.total_sessions,
          totalArticles: overview.total_articles,
          positive: overview.sentiment_distribution.positive,
          negative: overview.sentiment_distribution.negative,
          neutral: overview.sentiment_distribution.neutral,
        });
      } catch {
        setStats(null);
      }
    };
    void load();
  }, []);

  const totalSentiment = (stats?.positive ?? 0) + (stats?.negative ?? 0) + (stats?.neutral ?? 0);
  const safePct = (value: number) => (totalSentiment > 0 ? Math.round((value / totalSentiment) * 100) : 0);

  return (
    <section className="py-24">
      <motion.div variants={anim07StaggerContainer} initial="hidden" animate="show" className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <motion.div variants={anim01FadeUp} className="mx-auto max-w-4xl text-center">
          <p className="mb-4 text-xs uppercase tracking-[0.2em] text-accent">AI News Intelligence</p>
          <h1 className="font-[var(--font-headline)] text-4xl leading-[1.1] text-text md:text-6xl">
            Understand News Sentiment With Clarity
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-muted md:text-lg">
            Turn daily headline noise into decision-ready signals with article sentiment analysis, trend tracking, and source insights.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/dashboard" className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-[#4b3935] transition hover:bg-accent2">
              Start Analysis
            </Link>
            <Link href="/dashboard" className="rounded-xl border border-border px-6 py-3 text-sm font-semibold text-text transition hover:border-accent">
              View Dashboard
            </Link>
          </div>
        </motion.div>

        <motion.div variants={anim03FadeLeft} className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-4 rounded-2xl border border-border bg-panel p-6 shadow-sm md:grid-cols-3">
          {[{
            label: "Sessions",
            value: stats?.totalSessions ?? "-",
          }, {
            label: "Articles",
            value: stats?.totalArticles ?? "-",
          }, {
            label: "Positive Share",
            value: `${safePct(stats?.positive ?? 0)}%`,
          }].map((item) => (
            <motion.div key={item.label} variants={anim05ScaleIn} className="rounded-xl border border-border bg-canvas p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-muted">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold text-text">{item.value}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
