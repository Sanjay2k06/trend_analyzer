interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
}

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="max-w-2xl">
      {eyebrow ? <p className="text-xs uppercase tracking-[0.18em] text-accent2">{eyebrow}</p> : null}
      <h2 className="mt-2 font-[var(--font-headline)] text-3xl leading-tight text-text md:text-4xl">{title}</h2>
      {description ? <p className="mt-4 text-base text-muted">{description}</p> : null}
    </div>
  );
}
