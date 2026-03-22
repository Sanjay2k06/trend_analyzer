"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface APIUsage {
  endpoint: string;
  calls: number;
  lastUsed: string;
  avgResponseTime: number;
}

export function APIUsageStats() {
  const [usage, setUsage] = useState<APIUsage[]>([
    { endpoint: "/api/analyze", calls: 0, lastUsed: "Never", avgResponseTime: 0 },
    { endpoint: "/api/news", calls: 0, lastUsed: "Never", avgResponseTime: 0 },
    { endpoint: "/api/trends", calls: 0, lastUsed: "Never", avgResponseTime: 0 },
    { endpoint: "/api/history", calls: 0, lastUsed: "Never", avgResponseTime: 0 },
  ]);

  useEffect(() => {
    // Load from localStorage
    const savedUsage = localStorage.getItem("apiUsageStats");
    if (savedUsage) {
      setUsage(JSON.parse(savedUsage));
    }
  }, []);

  const totalCalls = usage.reduce((sum, u) => sum + u.calls, 0);
  const avgResponseTime = usage.length > 0
    ? usage.reduce((sum, u) => sum + u.avgResponseTime, 0) / usage.length
    : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>📡</span>
        <span>API Usage Statistics</span>
      </h3>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-4">
          <div className="text-sm opacity-90">Total API Calls</div>
          <div className="text-3xl font-bold">{totalCalls}</div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-4">
          <div className="text-sm opacity-90">Avg Response Time</div>
          <div className="text-3xl font-bold">{avgResponseTime.toFixed(0)}ms</div>
        </div>
      </div>

      {/* Endpoint Details */}
      <div className="space-y-3">
        {usage.map((endpoint, index) => (
          <motion.div
            key={endpoint.endpoint}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50"
          >
            <div className="flex items-center justify-between mb-2">
              <code className="text-sm font-mono text-blue-600 dark:text-blue-400">
                {endpoint.endpoint}
              </code>
              <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-1 rounded">
                {endpoint.calls} calls
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
              <span>Last used: {endpoint.lastUsed}</span>
              <span>{endpoint.avgResponseTime}ms avg</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
        <p className="text-xs text-gray-500">
          Stats are tracked locally in your browser
        </p>
      </div>
    </div>
  );
}

// Helper function to track API usage (can be called from api.ts)
export function trackAPIUsage(endpoint: string, responseTime: number) {
  const savedUsage = localStorage.getItem("apiUsageStats");
  const usage: APIUsage[] = savedUsage ? JSON.parse(savedUsage) : [];

  const existing = usage.find((u) => u.endpoint === endpoint);
  if (existing) {
    existing.calls++;
    existing.lastUsed = new Date().toLocaleString();
    existing.avgResponseTime = (existing.avgResponseTime * (existing.calls - 1) + responseTime) / existing.calls;
  } else {
    usage.push({
      endpoint,
      calls: 1,
      lastUsed: new Date().toLocaleString(),
      avgResponseTime: responseTime,
    });
  }

  localStorage.setItem("apiUsageStats", JSON.stringify(usage));
}
