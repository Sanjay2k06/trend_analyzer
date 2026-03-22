const cards = [
  {
    title: "AI Industry Sentiment",
    description: "Model-driven overview of positive vs cautionary narratives across AI product launches.",
  },
  {
    title: "Technology Market Trends",
    description: "Track topic acceleration and sentiment swings across venture, enterprise, and infrastructure news.",
  },
  {
    title: "Global News Mood Analysis",
    description: "Compare region-level headline tone shifts and detect emerging volatility early.",
  },
];

export function InsightsSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-12 lg:px-10">
      <h3 className="font-[var(--font-headline)] text-2xl text-text">Latest News Insights</h3>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {cards.map((card) => (
          <article key={card.title} className="card-lift rounded-2xl border border-border bg-panel p-5">
            <h4 className="text-lg text-text">{card.title}</h4>
            <p className="mt-3 text-sm text-muted">{card.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
