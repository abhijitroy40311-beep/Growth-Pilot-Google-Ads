import React from 'react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getRouteMetaByPath } from '../lib/routeMeta';
import { buildOrganizationAndWebSiteSchema } from '../lib/seo';
import { HeroSection } from '../components/sections/HeroSection';
import { HighlightBandSection } from '../components/sections/HighlightBandSection';
import { TrustCredibilitySection } from '../components/sections/TrustCredibilitySection';
import { ValuePropositionSection } from '../components/sections/ValuePropositionSection';
import { ServicesSection } from '../components/sections/ServicesSection';
import { GrowthTimeline } from '../components/sections/GrowthTimeline';
import { FinalCTASection } from '../components/sections/FinalCTASection';
import { HomeContactSection } from '../components/sections/HomeContactSection';

export const Home: React.FC = () => {
  const meta = getRouteMetaByPath('/')!;

  useDocumentMeta({
    title: meta.title,
    description: meta.description,
    path: '/',
    structuredData: buildOrganizationAndWebSiteSchema(),
  });

  return (
    <div id="home-journey-container" className="relative bg-[#0E0E0D]">
      <HeroSection />
      <HighlightBandSection />
      <TrustCredibilitySection />
      <ValuePropositionSection />
      <ServicesSection />
      <GrowthTimeline />
      <FinalCTASection />
      <HomeContactSection />
    </div>
  );
};

export default Home;
