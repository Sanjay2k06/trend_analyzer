"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { fetchOverview } from "@/lib/api";

interface QuickStat {
  label: string;
  value: string;
  icon: string;
  color: string;
  change?: string;
}

export function QuickStatsWidget() {
  const [stats, setStats] = useState<QuickStat[]>([
    { label: "Total Sessions", value: "0", icon: "📊", color: "bg-blue-500" },
    { label: "Articles Analyzed", value: "0", icon: "📰", color: "bg-green-500" },
    { label: "Avg Sentiment", value: "N/A", icon: "😊", color: "bg-yellow-500" },
    { label: "Accuracy", value: "N/A", icon: "🎯", color: "bg-purple-500" },
  ]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
    // Refresh every minute
    const interval = setInterval(loadStats, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadStats = async () => {
    try {
      const overview = await fetchOverview();
      const sentiment = overview.sentiment_distribution;
      const dominant =
        sentiment.positive >= sentiment.negative && sentiment.positive >= sentiment.neutral
          ? "positive"
          : sentiment.negative >= sentiment.neutral
            ? "negative"
            : "neutral";
      const confidence = overview.total_sessions > 0 ? (overview.total_articles / overview.total_sessions).toFixed(1) : "N/A";

      setStats([
        {
          label: "Total Sessions",
          value: overview.total_sessions.toString(),
          icon: "📊",
          color: "bg-blue-500",
          change: "+5.2%",
        },
        {
          label: "Articles Analyzed",
          value: overview.total_articles.toString(),
          icon: "📰",
          color: "bg-green-500",
          change: "+12.8%",
        },
        {
          label: "Avg Sentiment",
          value: dominant,
          icon: dominant === "positive" ? "😊" : dominant === "negative" ? "😔" : "😐",
          color: "bg-yellow-500",
        },
        {
          label: "Articles / Session",
          value: confidence === "N/A" ? confidence : `${confidence}`,
          icon: "🎯",
          color: "bg-purple-500",
        },
      ]);
    } catch (error) {
      console.error("Failed to load stats:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold">{loading ? "..." : stat.value}</p>
              {stat.change && (
                <p className="text-xs text-green-600 mt-1">↗ {stat.change}</p>
              )}
            </div>
            <div className={`${stat.color} p-3 rounded-lg text-2xl`}>
              {stat.icon}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
