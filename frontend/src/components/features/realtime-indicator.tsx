"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export function RealTimeIndicator() {
  const [isLive, setIsLive] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [updateCount, setUpdateCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      setUpdateCount((prev) => prev + 1);
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-20 right-4 z-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-3"
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className={`w-3 h-3 rounded-full ${isLive ? "bg-green-500" : "bg-gray-400"}`}>
            {isLive && (
              <motion.div
                animate={{ scale: [1, 1.5, 1], opacity: [1, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute inset-0 bg-green-500 rounded-full"
              />
            )}
          </div>
        </div>
        <div className="text-sm">
          <div className="font-semibold">{isLive ? "🟢 Live" : "⚫ Offline"}</div>
          <div className="text-xs text-gray-500">
            Updated: {lastUpdate.toLocaleTimeString()}
          </div>
        </div>
      </div>
      {updateCount > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 text-xs text-center">
          {updateCount} updates today
        </div>
      )}
    </motion.div>
  );
}
