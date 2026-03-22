"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import { anim07StaggerContainer, anim19SlideUpSoft } from "@/lib/animations";

export function Footer() {
  return (
    <footer className="border-t border-border bg-panel/90">
      <motion.div variants={anim07StaggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-12 lg:grid-cols-4 lg:px-10">
        <motion.div variants={anim19SlideUpSoft}>
          <p className="font-[var(--font-headline)] text-xl">AINI.</p>
          <p className="mt-3 text-sm text-muted">AI-powered news sentiment and trend intelligence for product and research teams.</p>
        </motion.div>

        <motion.div variants={anim19SlideUpSoft}>
          <h4 className="mb-3 text-sm font-semibold text-text">Navigation</h4>
          <div className="space-y-2 text-sm text-muted">
            <Link href="/">Home</Link>
            <Link href="/dashboard" className="block">Dashboard</Link>
            <Link href="/articles" className="block">Articles</Link>
            <Link href="/trends" className="block">Trends</Link>
            <Link href="/workbench" className="block">Ops Workbench</Link>
            <Link href="/innovation" className="block">Intelligence Studio</Link>
          </div>
        </motion.div>

        <motion.div variants={anim19SlideUpSoft}>
          <h4 className="mb-3 text-sm font-semibold text-text">Project</h4>
          <p className="text-sm text-muted">Built with Next.js, Tailwind, Framer Motion, and Recharts on top of a FastAPI backend.</p>
        </motion.div>

        <motion.div variants={anim19SlideUpSoft}>
          <h4 className="mb-3 text-sm font-semibold text-text">Connect</h4>
          <a className="block text-sm text-accent hover:text-accent2" href="https://github.com" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <p className="mt-2 text-sm text-muted">contact@aini.dev</p>
        </motion.div>
      </motion.div>
    </footer>
  );
}
