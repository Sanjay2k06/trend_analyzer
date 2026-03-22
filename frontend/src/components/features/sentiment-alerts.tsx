"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "@/lib/notifications";

interface SentimentAlert {
  id: string;
  keyword: string;
  threshold: number;
  type: "positive" | "negative" | "any";
  enabled: boolean;
}

export function SentimentAlerts() {
  const [alerts, setAlerts] = useState<SentimentAlert[]>([]);
  const [newKeyword, setNewKeyword] = useState("");
  const [threshold, setThreshold] = useState(70);
  const [alertType, setAlertType] = useState<"positive" | "negative" | "any">("any");

  const addAlert = () => {
    if (!newKeyword.trim()) return;

    const alert: SentimentAlert = {
      id: Date.now().toString(),
      keyword: newKeyword,
      threshold,
      type: alertType,
      enabled: true,
    };

    setAlerts([...alerts, alert]);
    localStorage.setItem("sentimentAlerts", JSON.stringify([...alerts, alert]));
    
    toast.success(`Alert created for "${newKeyword}"`);
    setNewKeyword("");
  };

  const toggleAlert = (id: string) => {
    const updated = alerts.map((a) => 
      a.id === id ? { ...a, enabled: !a.enabled } : a
    );
    setAlerts(updated);
    localStorage.setItem("sentimentAlerts", JSON.stringify(updated));
  };

  const deleteAlert = (id: string) => {
    const updated = alerts.filter((a) => a.id !== id);
    setAlerts(updated);
    localStorage.setItem("sentimentAlerts", JSON.stringify(updated));
    toast.success("Alert deleted");
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>🚨</span>
        <span>Sentiment Alerts</span>
      </h3>

      <div className="space-y-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">Keyword to Monitor</label>
          <input
            type="text"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            placeholder="e.g., Tesla, Bitcoin"
            className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Alert Type</label>
            <select
              value={alertType}
              onChange={(e) => setAlertType(e.target.value as any)}
              className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="any">Any Change</option>
              <option value="positive">Positive Spike</option>
              <option value="negative">Negative Spike</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Threshold: {threshold}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={threshold}
              onChange={(e) => setThreshold(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        <button
          onClick={addAlert}
          disabled={!newKeyword.trim()}
          className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          + Create Alert
        </button>
      </div>

      <div className="space-y-2">
        {alerts.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <div className="text-3xl mb-2">🔕</div>
            <p>No alerts configured</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-lg border transition-all ${
                alert.enabled 
                  ? "border-blue-300 bg-blue-50 dark:bg-blue-900/20" 
                  : "border-gray-200 dark:border-gray-700 opacity-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{alert.keyword}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      alert.type === "positive" ? "bg-green-100 text-green-700" :
                      alert.type === "negative" ? "bg-red-100 text-red-700" :
                      "bg-gray-100 text-gray-700"
                    }`}>
                      {alert.type}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Alert when changes exceed {alert.threshold}%
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => toggleAlert(alert.id)}
                    className="text-2xl"
                    title={alert.enabled ? "Disable" : "Enable"}
                  >
                    {alert.enabled ? "🔔" : "🔕"}
                  </button>
                  <button
                    onClick={() => deleteAlert(alert.id)}
                    className="text-xl text-red-500 hover:text-red-700"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
