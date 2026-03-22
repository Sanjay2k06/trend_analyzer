"use client";

import { motion } from "framer-motion";

import { SectionHeading } from "@/components/common/section-heading";
import { anim04FadeRight, anim07StaggerContainer, anim15SkewIn } from "@/lib/animations";

const bullets = [
  "Collect real-time global news from trusted publishers.",
  "Analyze sentiment using a production-grade BERT model.",
  "Surface patterns through trend and timeline intelligence.",
];

export function AboutSection() {
  return (
    <motion.section variants={anim07StaggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }} id="about" className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-20 lg:grid-cols-2 lg:px-10">
      <motion.div variants={anim04FadeRight} className="flex items-center justify-center">
        <div className="relative h-72 w-72 rounded-full border border-border bg-gradient-to-br from-[#1c232c] to-[#0f141a]">
          <div className="absolute -left-5 -top-4 h-16 w-16 rounded-full border border-accent/40 bg-accent/10" />
          <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full border border-[var(--soft-gold)]/40 bg-[var(--soft-gold)]/10" />
        </div>
      </motion.div>
      <motion.div variants={anim15SkewIn}>
        <SectionHeading
          eyebrow="About"
          title="How the Platform Works"
          description="A focused pipeline that turns raw headlines into actionable sentiment and trend insights for product, market, and research teams."
        />
        <ul className="mt-8 space-y-3">
          {bullets.map((bullet) => (
            <motion.li key={bullet} variants={anim15SkewIn} className="rounded-xl border border-border bg-panel px-4 py-3 text-sm text-muted">
              {bullet}
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </motion.section>
  );
}
