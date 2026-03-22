const sources = ["BBC", "TechCrunch", "Reuters", "The Verge"];

export function SocialProofStrip() {
  return (
    <section className="border-b border-border bg-[#10141b]">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6 px-6 py-8 md:flex-row md:justify-between lg:px-10">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">Trusted Sources</p>
        <div className="flex flex-wrap justify-center gap-8 text-base text-zinc-500">
          {sources.map((source) => (
            <span key={source} className="font-medium grayscale transition hover:text-zinc-300">
              {source}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
