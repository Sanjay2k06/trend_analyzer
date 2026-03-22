"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import { anim10CardLiftDelay2, anim12SlideMask } from "@/lib/animations";

export function CtaSection() {
  return (
    <section className="py-24">
      <motion.div variants={anim10CardLiftDelay2} initial="hidden" whileInView="show" viewport={{ once: true }} className="mx-auto w-full max-w-7xl rounded-3xl border border-border bg-panel px-6 py-12 lg:px-10">
      <motion.div variants={anim12SlideMask} className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.2em] text-accent2">Take Action</p>
        <h2 className="mt-4 font-[var(--font-headline)] text-3xl text-text md:text-4xl">Discover Global News Trends in Seconds</h2>
        <p className="mt-4 text-muted">Search any topic and instantly see sentiment insights.</p>
        <Link href="/dashboard" className="mt-8 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-semibold text-[#072013] transition hover:bg-accent2">
          Start Analysis
        </Link>
      </motion.div>
      </motion.div>
    </section>
  );
}
