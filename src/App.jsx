import React, { useRef } from 'react';
import { CoinSceneExperience } from './components/CoinSceneExperience';
import { Navigation } from './components/Navigation';
import { HeroSection } from './components/HeroSection';
import { VisionSection } from './components/VisionSection';
import { InnovationSection } from './components/InnovationSection';
import { ImpactSection } from './components/ImpactSection';
import { FinalSection } from './components/FinalSection';

export default function App() {
  const scrollContainerRef = useRef(null);

  return (
    <div ref={scrollContainerRef} className="relative min-h-screen w-full text-white">
      {/* Reusable 3D staircase + scroll-driven silver coin scene */}
      <CoinSceneExperience scrollContainerRef={scrollContainerRef} />

      {/* Minimal fixed navigation */}
      <Navigation />

      {/* Foreground 5-section editorial flow */}
      <main className="relative z-20">
        <HeroSection />
        <VisionSection />
        <InnovationSection />
        <ImpactSection />
        <FinalSection />
      </main>
    </div>
  );
}
