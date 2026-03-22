"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { fetchHistory } from "@/lib/api";

interface TimelineEvent {
  id: string;
  keyword: string;
  timestamp: string;
  sentiment: "positive" | "negative" | "neutral";
  articleCount: number;
}

export function AnalysisTimeline() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimeline();
  }, []);

  const loadTimeline = async () => {
    try {
      const history = await fetchHistory();
      const timeline: TimelineEvent[] = history.sessions.map((session) => ({
        id: session.session_id,
        keyword: session.query,
        timestamp: session.created_at,
        sentiment: session.positive_count > session.negative_count ? "positive" :
                  session.negative_count > session.positive_count ? "negative" : "neutral",
        articleCount: session.total_articles,
      }));
      setEvents(timeline.slice(0, 10));
    } catch (error) {
      console.error("Failed to load timeline:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
        <span>📜</span>
        <span>Analysis Timeline</span>
      </h3>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading timeline...</div>
      ) : events.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🕐</div>
          <p>No analysis history yet</p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500"></div>

          <div className="space-y-6">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative pl-12"
              >
                {/* Timeline Dot */}
                <div className={`absolute left-2 w-5 h-5 rounded-full border-4 border-white dark:border-gray-800 ${
                  event.sentiment === "positive" ? "bg-green-500" :
                  event.sentiment === "negative" ? "bg-red-500" : "bg-gray-500"
                }`}></div>

                {/* Event Card */}
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold">{event.keyword}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        📰 {event.articleCount} articles analyzed
                      </p>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(event.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
