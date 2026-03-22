import type { Metadata } from "next";
import { Manrope, Syne } from "next/font/google";
import "./globals.css";
import { ToastContainer } from "@/components/common/toast-container";
import { MainLayout } from "@/components/layout/main-layout";

const headlineFont = Syne({ subsets: ["latin"], variable: "--font-headline" });
const bodyFont = Manrope({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "AI/ML News Intelligence Platform",
  description: "Real-time AI/ML-powered news sentiment and trend intelligence platform.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${headlineFont.variable} ${bodyFont.variable} font-[var(--font-body)] antialiased transition-colors`}>
        <MainLayout>{children}</MainLayout>
        <ToastContainer />
      </body>
    </html>
  );
}
