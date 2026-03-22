export function DashboardPreviewSection() {
  return (
    <section className="py-24">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-accent">Dashboard Preview</p>
          <h2 className="mt-3 font-[var(--font-headline)] text-3xl text-text md:text-4xl">Analytics Workspace Snapshot</h2>
          <p className="mt-3 max-w-3xl text-sm text-muted">
            Review sentiment distribution, recent article highlights, and trend movement from one consolidated workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-border bg-panel p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-text">Sentiment Chart</h3>
            <div className="mt-5 space-y-4">
              <div>
                <div className="mb-1 flex items-center justify-between text-sm text-muted">
                  <span>Positive</span>
                  <span>46%</span>
                </div>
                <div className="h-2 rounded-full bg-[#e6d9c4]/20">
                  <div className="h-2 w-[46%] rounded-full bg-accent" />
                </div>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-sm text-muted">
                  <span>Neutral</span>
                  <span>34%</span>
                </div>
                <div className="h-2 rounded-full bg-[#e6d9c4]/20">
                  <div className="h-2 w-[34%] rounded-full bg-[#b8a99a]" />
                </div>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-sm text-muted">
                  <span>Negative</span>
                  <span>20%</span>
                </div>
                <div className="h-2 rounded-full bg-[#e6d9c4]/20">
                  <div className="h-2 w-[20%] rounded-full bg-[#7a615c]" />
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-border bg-[#f0e7d5] p-4 text-[#4b3935]">
              <p className="text-xs uppercase tracking-wide">Trend Summary</p>
              <p className="mt-2 text-sm">AI regulation sentiment remained stable while enterprise adoption topics rose 18% this week.</p>
            </div>
          </article>

          <article className="rounded-2xl border border-border bg-panel p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-text">Recent Article Preview</h3>
            <ul className="mt-5 space-y-3">
              {[
                "OpenAI expands enterprise integrations across finance sector",
                "Chip market outlook improves as AI demand accelerates",
                "Regulators discuss risk framework for generative AI",
                "Cloud providers report stronger AI workload growth",
              ].map((title) => (
                <li key={title} className="rounded-xl border border-border bg-[#4b3935] p-4">
                  <p className="text-sm text-text">{title}</p>
                  <p className="mt-2 text-xs text-muted">Updated 2h ago</p>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
