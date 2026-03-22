"use client";

import { motion } from "framer-motion";
import { Activity, BrainCircuit, TrendingUp } from "lucide-react";

import { SectionHeading } from "@/components/common/section-heading";
import { anim07StaggerContainer, anim08CardLift, anim13BlurIn } from "@/lib/animations";

const features = [
  {
    title: "Real-Time News Analysis",
    description: "Ingest and analyze current headlines in seconds.",
    icon: Activity,
  },
  {
    title: "Sentiment Intelligence",
    description: "Quantify positive, neutral, and negative narrative signals.",
    icon: BrainCircuit,
  },
  {
    title: "Trend Detection",
    description: "Track topic momentum and sentiment shifts over time.",
    icon: TrendingUp,
  },
  {
    title: "Source Reliability",
    description: "Review source quality and compare sentiment by publisher.",
    icon: Activity,
  },
];

export function FeaturesSection() {
  return (
    <motion.section variants={anim07StaggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="py-24">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
      <motion.div variants={anim13BlurIn}>
        <SectionHeading
          eyebrow="Features"
          title="Built For Daily Intelligence Workflows"
          description="A structured SaaS dashboard experience designed for research teams, strategy leads, and product decision-makers."
        />
      </motion.div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <motion.article key={feature.title} variants={anim08CardLift} className="card-lift flex h-full flex-col rounded-2xl border border-border bg-panel p-6 shadow-sm">
              <Icon className="h-6 w-6 text-accent" />
              <h3 className="mt-5 font-[var(--font-headline)] text-xl text-text">{feature.title}</h3>
              <p className="mt-3 text-sm text-muted">{feature.description}</p>
            </motion.article>
          );
        })}
      </div>
      </div>
    </motion.section>
  );
}
