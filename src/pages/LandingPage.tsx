import { AppLayout } from "../components/layout/AppLayout";
import { HeroSection } from "../components/landing/HeroSection";
import { TrustIndicators } from "../components/landing/TrustIndicators";
import { HowItWorks } from "../components/landing/HowItWorks";
import { FeatureGrid } from "../components/landing/FeatureGrid";
import { PrivacyArchitecture } from "../components/landing/PrivacyArchitecture";
import { SecurityReferences } from "../components/landing/SecurityReferences";
import { CallToAction } from "../components/landing/CallToAction";

export function LandingPage() {
  return (
    <AppLayout>
      <HeroSection />
      <TrustIndicators />
      <HowItWorks />
      <FeatureGrid />
      <PrivacyArchitecture />
      <SecurityReferences />
      <CallToAction />
    </AppLayout>
  );
}
