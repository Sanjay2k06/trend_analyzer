"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const popularKeywords = [
  "OpenAI", "ChatGPT", "Google AI", "Tesla", "Apple", "Microsoft",
  "Amazon", "Meta", "Netflix", "SpaceX", "NVIDIA", "AMD",
  "Bitcoin", "Ethereum", "AI Technology", "Machine Learning"
];

const trendingTopics = [
  "🔥 Artificial Intelligence",
  "💰 Cryptocurrency",
  "🚀 Space Technology",
  "🎮 Gaming Industry",
  "🌍 Climate Change",
  "💊 Healthcare Innovation"
];

export function KeywordSuggestions() {
  const [suggestions, setSuggestions] = useState<string[]>(popularKeywords);
  const [showTrending, setShowTrending] = useState(false);

  const handleSuggestionClick = (keyword: string) => {
    window.location.href = `/dashboard?q=${encodeURIComponent(keyword)}`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span>💡</span>
          <span>Keyword Suggestions</span>
        </h3>
        <button
          onClick={() => setShowTrending(!showTrending)}
          className="text-sm px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-800"
        >
          {showTrending ? "Popular" : "Trending"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(showTrending ? trendingTopics : suggestions).map((keyword, index) => (
          <motion.button
            key={keyword}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSuggestionClick(keyword)}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full text-sm font-medium hover:shadow-lg transition-all"
          >
            {keyword}
          </motion.button>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 text-center">
          💡 Click any suggestion to analyze sentiment instantly
        </p>
      </div>
    </div>
  );
}
