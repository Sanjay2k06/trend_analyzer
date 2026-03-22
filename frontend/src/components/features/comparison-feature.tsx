"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export interface ComparisonData {
  keyword1: string;
  keyword2: string;
  data1?: { positive: number; negative: number; neutral: number };
  data2?: { positive: number; negative: number; neutral: number };
}

export function ComparisonFeature() {
  const [keyword1, setKeyword1] = useState("");
  const [keyword2, setKeyword2] = useState("");
  const [comparing, setComparing] = useState(false);

  const handleCompare = async () => {
    setComparing(true);
    // Compare logic would call API
    setTimeout(() => setComparing(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>⚖️</span>
        <span>Compare Keywords</span>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-2">Keyword 1</label>
          <input
            type="text"
            value={keyword1}
            onChange={(e) => setKeyword1(e.target.value)}
            placeholder="e.g., OpenAI"
            className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Keyword 2</label>
          <input
            type="text"
            value={keyword2}
            onChange={(e) => setKeyword2(e.target.value)}
            placeholder="e.g., Google AI"
            className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
      </div>
      <button
        onClick={handleCompare}
        disabled={comparing || !keyword1 || !keyword2}
        className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {comparing ? "Comparing..." : "Compare Sentiments"}
      </button>
    </div>
  );
}
