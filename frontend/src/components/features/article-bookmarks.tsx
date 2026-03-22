"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Article } from "@/lib/types";

interface BookmarkedArticle extends Article {
  bookmarkedAt: string;
}

export function ArticleBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkedArticle[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("bookmarkedArticles");
    if (saved) {
      setBookmarks(JSON.parse(saved));
    }
  }, []);

  const removeBookmark = (url: string) => {
    const updated = bookmarks.filter((b) => b.url !== url);
    setBookmarks(updated);
    localStorage.setItem("bookmarkedArticles", JSON.stringify(updated));
  };

  const exportBookmarks = () => {
    const dataStr = JSON.stringify(bookmarks, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bookmarks-${new Date().toISOString()}.json`;
    link.click();
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span>🔖</span>
          <span>Bookmarked Articles</span>
          <span className="text-sm font-normal text-gray-500">({bookmarks.length})</span>
        </h3>
        {bookmarks.length > 0 && (
          <button
            onClick={exportBookmarks}
            className="text-sm px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            📥 Export
          </button>
        )}
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {bookmarks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📚</div>
            <p>No bookmarks yet</p>
            <p className="text-sm mt-1">Bookmark articles to read later</p>
          </div>
        ) : (
          bookmarks.map((article) => (
            <motion.div
              key={article.url}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="flex-1">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium hover:text-blue-600 line-clamp-2"
                  >
                    {article.title}
                  </a>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                    <span>📰 {article.source}</span>
                    {article.sentiment_label && (
                      <span className={`px-2 py-0.5 rounded-full ${
                        article.sentiment_label === "positive" ? "bg-green-100 text-green-700" :
                        article.sentiment_label === "negative" ? "bg-red-100 text-red-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {article.sentiment_label}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => removeBookmark(article.url)}
                  className="text-red-500 hover:text-red-700 text-xl"
                  title="Remove bookmark"
                >
                  🗑️
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

// Export helper function for other components to use
export function bookmarkArticle(article: Article) {
  const saved = localStorage.getItem("bookmarkedArticles");
  const bookmarks: BookmarkedArticle[] = saved ? JSON.parse(saved) : [];
  
  const bookmarked: BookmarkedArticle = {
    ...article,
    bookmarkedAt: new Date().toISOString(),
  };
  
  // Avoid duplicates
  if (!bookmarks.find((b) => b.url === article.url)) {
    bookmarks.unshift(bookmarked);
    localStorage.setItem("bookmarkedArticles", JSON.stringify(bookmarks.slice(0, 50)));
  }
}
