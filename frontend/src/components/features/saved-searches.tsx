"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface SavedSearch {
  id: string;
  keyword: string;
  savedAt: string;
  isFavorite: boolean;
}

export function SavedSearches() {
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [currentKeyword, setCurrentKeyword] = useState("");

  useEffect(() => {
    // Load from localStorage
    const saved = localStorage.getItem("savedSearches");
    if (saved) {
      setSearches(JSON.parse(saved));
    }
  }, []);

  const saveSearch = () => {
    if (!currentKeyword.trim()) return;
    
    const newSearch: SavedSearch = {
      id: Date.now().toString(),
      keyword: currentKeyword,
      savedAt: new Date().toISOString(),
      isFavorite: false,
    };
    
    const updated = [newSearch, ...searches].slice(0, 10);
    setSearches(updated);
    localStorage.setItem("savedSearches", JSON.stringify(updated));
    setCurrentKeyword("");
  };

  const toggleFavorite = (id: string) => {
    const updated = searches.map((s) => 
      s.id === id ? { ...s, isFavorite: !s.isFavorite } : s
    );
    setSearches(updated);
    localStorage.setItem("savedSearches", JSON.stringify(updated));
  };

  const deleteSearch = (id: string) => {
    const updated = searches.filter((s) => s.id !== id);
    setSearches(updated);
    localStorage.setItem("savedSearches", JSON.stringify(updated));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>⭐</span>
        <span>Saved Searches</span>
      </h3>
      
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={currentKeyword}
          onChange={(e) => setCurrentKeyword(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && saveSearch()}
          placeholder="Search keyword to save..."
          className="flex-1 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
        />
        <button
          onClick={saveSearch}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          💾 Save
        </button>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {searches.length === 0 ? (
          <p className="text-center text-gray-500 py-4">No saved searches yet</p>
        ) : (
          searches.map((search) => (
            <motion.div
              key={search.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleFavorite(search.id)}
                  className="text-xl"
                >
                  {search.isFavorite ? "⭐" : "☆"}
                </button>
                <a
                  href={`/dashboard?q=${encodeURIComponent(search.keyword)}`}
                  className="font-medium hover:text-blue-600"
                >
                  {search.keyword}
                </a>
              </div>
              <button
                onClick={() => deleteSearch(search.id)}
                className="text-red-500 hover:text-red-700"
              >
                🗑️
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
