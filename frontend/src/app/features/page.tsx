"use client";

import { useState } from "react";
import { motion } from "framer-motion";

// Import all 15 new features
import { QuickStatsWidget as QuickStats } from "@/components/features/quick-stats";
import { KeywordSuggestions } from "@/components/features/keyword-suggestions";
import { SavedSearches } from "@/components/features/saved-searches";
import { RealTimeIndicator as RealtimeIndicator } from "@/components/features/realtime-indicator";
import { DateRangePicker } from "@/components/features/date-range-picker";
import { ComparisonFeature } from "@/components/features/comparison-feature";
import { WordCloudVisualization, generateWordFrequencies } from "@/components/features/word-cloud";
import { ArticleBookmarks } from "@/components/features/article-bookmarks";
import { BatchAnalysis } from "@/components/features/batch-analysis";
import { AnalysisTimeline } from "@/components/features/analysis-timeline";
import { ExportTemplates } from "@/components/features/export-templates";
import { APIUsageStats } from "@/components/features/api-usage-stats";
import { SourceReliability } from "@/components/features/source-reliability";
import { SentimentAlerts } from "@/components/features/sentiment-alerts";
import { ReportGenerator } from "@/components/features/report-generator";
import { PageFeaturePack } from "@/components/features/page-feature-pack";
import { BonusFeaturePack } from "@/components/features/bonus-feature-pack";

export default function FeaturesPage() {
  const [words] = useState(generateWordFrequencies([
    { title: "AI Technology Advances in 2024" },
    { title: "Machine Learning Breaking New Ground" },
    { title: "Artificial Intelligence in Healthcare" },
  ]));

  return (
    <section className="space-y-6">
      <RealtimeIndicator />
      
      <div>
        <div className="mb-8">
          <h1 className="font-[var(--font-headline)] text-2xl font-bold mb-2 text-text">All Features Showcase</h1>
          <p className="text-muted">Complete overview of all 15+ new features in the sentiment analysis platform</p>
        </div>

        {/* Row 1: Dashboard Widgets */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">📊 Dashboard Widgets</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <QuickStats />
            <RealtimeIndicator />
          </div>
        </div>

        {/* Row 2: Analysis Features */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">🔍 Analysis Tools</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <ComparisonFeature />
            <BatchAnalysis />
          </div>
        </div>

        {/* Row 3: Search & Suggestions */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">💡 Search & Suggestions</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <KeywordSuggestions />
            <SavedSearches />
          </div>
        </div>

        {/* Row 4: Data Management */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">📚 Data Management</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <ArticleBookmarks />
            <DateRangePicker onDateChange={(fromDate, toDate) => console.log("Date range:", fromDate, toDate)} />
          </div>
        </div>

        {/* Row 5: Visualization */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">📈 Visualizations</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <WordCloudVisualization words={words} />
            <AnalysisTimeline />
          </div>
        </div>

        {/* Row 6: Export & Reports */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">📤 Export & Reports</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <ExportTemplates />
            <ReportGenerator />
          </div>
        </div>

        {/* Row 7: Monitoring & Alerts */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">🚨 Monitoring & Alerts</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <SentimentAlerts />
            <APIUsageStats />
          </div>
        </div>

        {/* Row 8: Source Analysis */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">🎖️ Source Analysis</h2>
          <SourceReliability />
        </div>

        {/* Feature Summary List */}
        <div className="mt-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-2xl font-semibold mb-4">✅ Complete Feature List</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: "📊", name: "Quick Stats Dashboard", desc: "Real-time metrics overview" },
              { icon: "⚖️", name: "Keyword Comparison", desc: "Compare 2 keywords side-by-side" },
              { icon: "💾", name: "Saved Searches", desc: "Manage search history with favorites" },
              { icon: "🟢", name: "Real-time Indicator", desc: "Live connection status" },
              { icon: "💡", name: "Keyword Suggestions", desc: "Popular & trending topics" },
              { icon: "🔖", name: "Article Bookmarks", desc: "Save articles for later" },
              { icon: "📅", name: "Date Range Picker", desc: "Filter by date presets" },
              { icon: "⚡", name: "Batch Analysis", desc: "Analyze multiple keywords at once" },
              { icon: "📜", name: "Analysis Timeline", desc: "Historical analysis view" },
              { icon: "📤", name: "Export Templates", desc: "Multiple export formats" },
              { icon: "📡", name: "API Usage Stats", desc: "Track API performance" },
              { icon: "☁️", name: "Word Cloud", desc: "Visual keyword frequency" },
              { icon: "🎖️", name: "Source Reliability", desc: "News source rankings" },
              { icon: "🚨", name: "Sentiment Alerts", desc: "Automated notifications" },
              { icon: "📋", name: "Report Generator", desc: "Custom report builder" },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="text-2xl mb-2">{feature.icon}</div>
                <h3 className="font-semibold text-sm mb-1">{feature.name}</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <PageFeaturePack
          pageKey="features"
          pageTitle="Features"
          titleSuffix="Demo Controls"
          notePlaceholder="Write feature demo checklist"
          defaultAccent="blue"
          defaultFilter="demo"
          filterOptions={["all", "demo", "stable", "experimental"]}
        />
        <BonusFeaturePack pageKey="features" pageTitle="Features" />
      </div>
    </section>
  );
}
