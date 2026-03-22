"use client";

import { useEffect, useRef } from "react";

interface WordCloudProps {
  words: { text: string; value: number }[];
}

export function WordCloudVisualization({ words }: WordCloudProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || words.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Sort words by value
    const sortedWords = [...words].sort((a, b) => b.value - a.value);
    const maxValue = sortedWords[0]?.value || 1;

    // Draw words
    sortedWords.slice(0, 30).forEach((word, index) => {
      const fontSize = 12 + (word.value / maxValue) * 48;
      ctx.font = `${fontSize}px Arial`;
      ctx.fillStyle = `hsl(${(index * 137.5) % 360}, 70%, 60%)`;
      
      const x = Math.random() * (canvas.width - 100) + 50;
      const y = Math.random() * (canvas.height - 40) + 40;
      
      ctx.fillText(word.text, x, y);
    });
  }, [words]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>☁️</span>
        <span>Word Cloud</span>
      </h3>
      
      {words.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-2">💬</div>
          <p>No data yet. Run an analysis to see word cloud.</p>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          width={600}
          height={400}
          className="w-full h-auto rounded-lg bg-gray-50 dark:bg-gray-900"
        />
      )}
    </div>
  );
}

// Helper function to generate word frequencies from articles
export function generateWordFrequencies(articles: { title: string; content?: string }[]): { text: string; value: number }[] {
  const wordCounts = new Map<string, number>();
  const stopWords = new Set(["the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by", "from", "as", "is", "was", "are", "were", "been", "be", "have", "has", "had", "do", "does", "did", "will", "would", "could", "should", "may", "might", "can", "this", "that", "these", "those", "it", "its"]);

  articles.forEach((article) => {
    const text = `${article.title} ${article.content || ""}`.toLowerCase();
    const words = text.match(/\b[a-z]{3,}\b/g) || [];
    
    words.forEach((word) => {
      if (!stopWords.has(word)) {
        wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
      }
    });
  });

  return Array.from(wordCounts.entries())
    .map(([text, value]) => ({ text, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 50);
}
