"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/dashboard?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border/30 bg-panel/95 backdrop-blur-xl shadow-sm">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Left: Page Context */}
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-text">AI/ML Intelligence Platform</h1>
        </div>

        {/* Right: Utility Actions */}
        <div className="flex items-center gap-3">
          {/* Search Toggle */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className={`group relative overflow-hidden rounded-lg border px-3 py-2 text-sm font-medium transition-all duration-300 ${
              searchOpen
                ? "border-accent/50 bg-accent/10 text-accent shadow-md"
                : "border-border/30 bg-white/50 text-muted hover:border-accent/40 hover:bg-accent/5 hover:text-text"
            }`}
            title="Search"
          >
            <span className="flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="hidden sm:inline">Search</span>
            </span>
          </button>

          {/* Notifications */}
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="group relative rounded-lg border border-border/30 bg-white/50 p-2 text-muted transition-all duration-300 hover:border-accent/40 hover:bg-accent/5 hover:text-text"
            title="Notifications"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent shadow-lg"></span>
          </button>

          {/* Start Analysis CTA */}
          <Link
            href="/dashboard"
            className="group relative overflow-hidden rounded-lg border border-accent/50 bg-gradient-to-r from-accent via-accent2 to-accent px-5 py-2 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg"
          >
            <span className="relative z-10 flex items-center gap-2">
              <svg className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Start Analysis</span>
            </span>
          </Link>

          {/* Profile Menu */}
          <button className="flex items-center gap-2 rounded-lg border border-border/30 bg-white/50 px-3 py-2 text-sm transition-all duration-300 hover:border-accent/40 hover:bg-accent/5">
            <div className="h-7 w-7 rounded-full bg-gradient-to-br from-accent to-accent2 shadow-md"></div>
            <span className="hidden font-medium text-text md:inline">Analyst</span>
          </button>
        </div>
      </div>

      {/* Search Dropdown */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-border/20 bg-white/80 backdrop-blur-xl"
          >
            <form onSubmit={handleSearch} className="mx-auto max-w-4xl px-6 py-5">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                    <svg className="h-5 w-5 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for intelligence insights, entities, or trends..."
                    className="w-full rounded-lg border border-border/30 bg-white pl-12 pr-4 py-3 text-text placeholder-muted/70 shadow-sm transition-all duration-300 focus:border-accent focus:shadow-md focus:outline-none focus:ring-2 focus:ring-accent/20"
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-accent to-accent2 px-8 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg"
                >
                  Analyze
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notifications Dropdown */}
      <AnimatePresence>
        {notificationsOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute right-6 top-16 mt-2 w-80 rounded-lg border border-border/30 bg-white shadow-xl z-50"
          >
            <div className="p-4">
              <h3 className="mb-3 font-semibold text-text">Notifications</h3>
              <div className="space-y-2">
                <div className="rounded-lg border border-border/20 bg-panel/30 p-3 text-sm">
                  <div className="font-medium text-text">New Alert Triggered</div>
                  <div className="text-xs text-muted">Sentiment shift detected - 5 min ago</div>
                </div>
                <div className="rounded-lg border border-border/20 bg-panel/30 p-3 text-sm">
                  <div className="font-medium text-text">Analysis Complete</div>
                  <div className="text-xs text-muted">Your report is ready - 15 min ago</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
