"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PageFeaturePack } from "@/components/features/page-feature-pack";
import { BonusFeaturePack } from "@/components/features/bonus-feature-pack";
import { anim01FadeUp, anim05ScaleIn, anim07StaggerContainer } from "@/lib/animations";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // Save to localStorage
    localStorage.setItem("settings", JSON.stringify({ apiKey, autoRefresh, pageSize }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <motion.div
        variants={anim07StaggerContainer}
        initial="hidden"
        animate="show"
      >
        <motion.h1 variants={anim01FadeUp} className="mb-2 text-2xl font-bold text-text">
          Settings
        </motion.h1>
        <motion.p variants={anim01FadeUp} className="mb-8 text-sm text-muted">
          Customize your experience and preferences
        </motion.p>

          <motion.div variants={anim05ScaleIn} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-border bg-panel p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-text">API Configuration</h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-text">
                    Custom API Key (Optional)
                  </label>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter your own API key"
                    className="ui-input"
                  />
                  <p className="mt-1 text-xs text-muted">
                    If provided, your own API key will be used instead of the default
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-panel p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-text">Analysis Preferences</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-text">Auto Refresh</h3>
                    <p className="text-sm text-muted">Automatically refresh dashboard data</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoRefresh}
                      onChange={(e) => setAutoRefresh(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-text">
                    Default Page Size: {pageSize}
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={pageSize}
                    onChange={(e) => setPageSize(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted">
                    <span>5</span>
                    <span>50</span>
                  </div>
                </div>
              </div>
            </div>
            </div>

            <div className="flex justify-end">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                className="ui-btn bg-accent text-[#4b3935] transition-colors hover:bg-accent2"
              >
                {saved ? "✓ Saved!" : "Save Settings"}
              </motion.button>
            </div>

            <PageFeaturePack
              pageKey="settings"
              pageTitle="Settings"
              titleSuffix="Workspace"
              notePlaceholder="Record a preference change note"
              defaultAccent="orange"
              defaultFilter="all"
              filterOptions={["all", "display", "api", "analysis"]}
            />
            <BonusFeaturePack pageKey="settings" pageTitle="Settings" />
          </motion.div>
        </motion.div>
    </div>
  );
}
