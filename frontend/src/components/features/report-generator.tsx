"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "@/lib/notifications";

interface ReportConfig {
  title: string;
  dateRange: string;
  includeSections: {
    summary: boolean;
    sentiment: boolean;
    articles: boolean;
    trends: boolean;
    sources: boolean;
    charts: boolean;
  };
  format: "pdf" | "html" | "docx";
}

export function ReportGenerator() {
  const [config, setConfig] = useState<ReportConfig>({
    title: "Sentiment Analysis Report",
    dateRange: "Last 7 days",
    includeSections: {
      summary: true,
      sentiment: true,
      articles: true,
      trends: true,
      sources: true,
      charts: true,
    },
    format: "pdf",
  });
  const [generating, setGenerating] = useState(false);

  const toggleSection = (section: keyof ReportConfig["includeSections"]) => {
    setConfig({
      ...config,
      includeSections: {
        ...config.includeSections,
        [section]: !config.includeSections[section],
      },
    });
  };

  const generateReport = async () => {
    setGenerating(true);
    
    // Simulate report generation
    setTimeout(() => {
      setGenerating(false);
      toast.success(`Report "${config.title}" generated successfully!`);
      
      // Create a mock download
      const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${config.title.replace(/\s+/g, "_")}.${config.format}`;
      a.click();
      URL.revokeObjectURL(url);
    }, 2000);
  };

  const sections = [
    { key: "summary", label: "Executive Summary", icon: "📝" },
    { key: "sentiment", label: "Sentiment Analysis", icon: "📊" },
    { key: "articles", label: "Article Breakdown", icon: "📰" },
    { key: "trends", label: "Trending Topics", icon: "📈" },
    { key: "sources", label: "Source Analysis", icon: "🗂️" },
    { key: "charts", label: "Visual Charts", icon: "📉" },
  ] as const;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>📋</span>
        <span>Report Generator</span>
      </h3>

      <div className="space-y-4">
        {/* Report Title */}
        <div>
          <label className="block text-sm font-medium mb-1">Report Title</label>
          <input
            type="text"
            value={config.title}
            onChange={(e) => setConfig({ ...config, title: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          />
        </div>

        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium mb-1">Date Range</label>
          <select
            value={config.dateRange}
            onChange={(e) => setConfig({ ...config, dateRange: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          >
            <option>Last 24 hours</option>
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>Last 90 days</option>
            <option>All time</option>
          </select>
        </div>

        {/* Sections to Include */}
        <div>
          <label className="block text-sm font-medium mb-2">Include Sections</label>
          <div className="grid grid-cols-2 gap-2">
            {sections.map((section) => (
              <motion.button
                key={section.key}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleSection(section.key)}
                className={`p-3 rounded-lg border-2 text-left transition-all ${
                  config.includeSections[section.key]
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                    : "border-gray-200 dark:border-gray-700"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{section.icon}</span>
                  <span className="text-sm font-medium">{section.label}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Export Format */}
        <div>
          <label className="block text-sm font-medium mb-2">Export Format</label>
          <div className="flex gap-2">
            {["pdf", "html", "docx"].map((format) => (
              <button
                key={format}
                onClick={() => setConfig({ ...config, format: format as any })}
                className={`flex-1 py-2 px-4 rounded-lg border-2 font-medium transition-all ${
                  config.format === format
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600"
                    : "border-gray-200 dark:border-gray-700 hover:border-blue-300"
                }`}
              >
                {format.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={generateReport}
          disabled={generating}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {generating ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin">⏳</span>
              Generating Report...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span>📥</span>
              Generate & Download Report
            </span>
          )}
        </motion.button>
      </div>

      {/* Preview */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 mb-2">Report Preview:</p>
        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm">
          <div className="font-semibold">{config.title}</div>
          <div className="text-gray-600 dark:text-gray-400 text-xs mt-1">
            {config.dateRange} • {config.format.toUpperCase()} • 
            {" "}{Object.values(config.includeSections).filter(Boolean).length} sections
          </div>
        </div>
      </div>
    </div>
  );
}
