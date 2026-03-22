import { CtaSection } from "@/components/landing/cta-section";
import { DashboardPreviewSection } from "@/components/landing/dashboard-preview-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { HeroSection } from "@/components/landing/hero-section";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      <DashboardPreviewSection />
      <CtaSection />
    </main>
  );
}
