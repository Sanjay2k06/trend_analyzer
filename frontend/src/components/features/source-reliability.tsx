"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface SourceRating {
  source: string;
  reliability: number;
  articlesCount: number;
  avgSentiment: "positive" | "negative" | "neutral";
}

const knownSources: Record<string, { reliability: number; bias?: string }> = {
  "Reuters": { reliability: 95, bias: "center" },
  "BBC": { reliability: 92, bias: "center-left" },
  "CNN": { reliability: 85, bias: "left" },
  "Fox News": { reliability: 80, bias: "right" },
  "NYTimes": { reliability: 90, bias: "center-left" },
  "WSJ": { reliability: 93, bias: "center-right" },
  "AP News": { reliability: 96, bias: "center" },
  "NPR": { reliability: 88, bias: "center-left" },
};

export function SourceReliability() {
  const [ratings, setRatings] = useState<SourceRating[]>([]);

  useEffect(() => {
    // In real app, this would come from analyzed articles
    const sampleRatings: SourceRating[] = Object.entries(knownSources).map(([source, data]) => ({
      source,
      reliability: data.reliability,
      articlesCount: Math.floor(Math.random() * 50) + 5,
      avgSentiment: Math.random() > 0.5 ? "positive" : Math.random() > 0.5 ? "negative" : "neutral",
    }));
    setRatings(sampleRatings);
  }, []);

  const getReliabilityColor = (score: number) => {
    if (score >= 90) return "text-green-600 dark:text-green-400";
    if (score >= 75) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getReliabilityBadge = (score: number) => {
    if (score >= 90) return "🟢 Highly Reliable";
    if (score >= 75) return "🟡 Moderately Reliable";
    return "🔴 Less Reliable";
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>🎖️</span>
        <span>Source Reliability Ratings</span>
      </h3>

      <div className="space-y-3">
        {ratings.sort((a, b) => b.reliability - a.reliability).map((rating, index) => (
          <motion.div
            key={rating.source}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{index < 3 ? "🥇🥈🥉"[index] : "📰"}</span>
                <div>
                  <h4 className="font-semibold">{rating.source}</h4>
                  <p className="text-xs text-gray-500">{rating.articlesCount} articles analyzed</p>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-bold ${getReliabilityColor(rating.reliability)}`}>
                  {rating.reliability}%
                </div>
                <div className="text-xs text-gray-500">
                  {getReliabilityBadge(rating.reliability)}
                </div>
              </div>
            </div>

            {/* Reliability Bar */}
            <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${rating.reliability}%` }}
                transition={{ delay: index * 0.05 + 0.3, duration: 0.6 }}
                className={`h-full ${
                  rating.reliability >= 90 ? "bg-green-500" :
                  rating.reliability >= 75 ? "bg-yellow-500" : "bg-red-500"
                }`}
              />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 text-center">
          Ratings based on historical accuracy, fact-checking, and editorial standards
        </p>
      </div>
    </div>
  );
}