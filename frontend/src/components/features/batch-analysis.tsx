"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { runAnalysis } from "@/lib/api";
import { toast } from "@/lib/notifications";

export function BatchAnalysis() {
  const [keywords, setKeywords] = useState<string[]>([""]);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const addKeyword = () => {
    setKeywords([...keywords, ""]);
  };

  const updateKeyword = (index: number, value: string) => {
    const updated = [...keywords];
    updated[index] = value;
    setKeywords(updated);
  };

  const removeKeyword = (index: number) => {
    setKeywords(keywords.filter((_, i) => i !== index));
  };

  const analyzeBatch = async () => {
    const validKeywords = keywords.filter((k) => k.trim());
    if (validKeywords.length === 0) return;

    setAnalyzing(true);
    const batchResults = [];

    for (const keyword of validKeywords) {
      try {
        const result = await runAnalysis(keyword, false, { includeTwitter: false });
        batchResults.push({ keyword, result, success: true });
        toast.success(`✓ Analyzed: ${keyword}`);
      } catch (error) {
        batchResults.push({ keyword, error, success: false });
        toast.error(`✗ Failed: ${keyword}`);
      }
    }

    setResults(batchResults);
    setAnalyzing(false);
    toast.success(`Batch analysis complete! ${batchResults.length} keywords processed`);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>⚡</span>
        <span>Batch Analysis</span>
      </h3>

      <div className="space-y-3 mb-4">
        {keywords.map((keyword, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="text"
              value={keyword}
              onChange={(e) => updateKeyword(index, e.target.value)}
              placeholder={`Keyword ${index + 1}`}
              className="flex-1 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
            />
            {keywords.length > 1 && (
              <button
                onClick={() => removeKeyword(index)}
                className="px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={addKeyword}
          className="flex-1 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 transition-colors"
        >
          + Add Keyword
        </button>
        <button
          onClick={analyzeBatch}
          disabled={analyzing || keywords.filter((k) => k.trim()).length === 0}
          className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {analyzing ? "Analyzing..." : `Analyze ${keywords.filter((k) => k.trim()).length} Keywords`}
        </button>
      </div>

      {results.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <h4 className="font-semibold mb-3">Results</h4>
          <div className="space-y-2">
            {results.map((r, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg ${r.success ? "bg-green-50 dark:bg-green-900/20" : "bg-red-50 dark:bg-red-900/20"}`}
              >
                <div className="font-medium">{r.keyword}</div>
                {r.success && r.result.positive_count !== undefined && (
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    🟢 {r.result.positive_count} | ⚪ {r.result.neutral_count} | 🔴 {r.result.negative_count}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
