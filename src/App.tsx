import React, { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Navbar } from './components/sections/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { ConsoleShowcase } from './components/sections/ConsoleShowcase';
import { WorkflowHorizontalSection } from './components/sections/WorkflowHorizontalSection';
import { SafetyBoundariesSection } from './components/sections/SafetyBoundariesSection';
import { SetupStepsSection } from './components/sections/SetupStepsSection';
import { FinalCtaSection } from './components/sections/FinalCtaSection';
import { IntroPhase } from './components/ui/Primitives';
import { EASE_CINEMATIC, SectionTransition } from './components/ui/MotionPrimitives';
import {
  AmbientBackground,
  BackToTopButton,
  CursorSpotlight,
  CustomCursor,
} from './components/ui/AmbientExperience';

export const App: React.FC = () => {
  const [skipIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrolled = window.scrollY > 40;
    return reduced || scrolled;
  });

  const [introPhase, setIntroPhase] = useState<IntroPhase>(() => (skipIntro ? 'ready' : 'pop'));

  // Four-beat intro choreography:
  // 1) 'pop'    (0ms):    Filum symbol pops dead-center
  // 2) 'reveal' (580ms):  Symbol glides left while official 'filum' wordmark reveals
  // 3) 'dock'   (1320ms): Full lockup glides up to top-center sticky navbar
  // 4) 'ready'  (1960ms): Sticky navbar links flank out & Section 1 reveals progressively
  useEffect(() => {
    if (skipIntro) return;

    const tReveal = window.setTimeout(() => setIntroPhase('reveal'), 580);
    const tDock = window.setTimeout(() => setIntroPhase('dock'), 1320);
    const tReady = window.setTimeout(() => setIntroPhase('ready'), 1960);

    const onEarlyScroll = () => {
      if (window.scrollY > 40) {
        window.clearTimeout(tReveal);
        window.clearTimeout(tDock);
        window.clearTimeout(tReady);
        setIntroPhase('ready');
      }
    };

    window.addEventListener('scroll', onEarlyScroll, { passive: true });
    return () => {
      window.clearTimeout(tReveal);
      window.clearTimeout(tDock);
      window.clearTimeout(tReady);
      window.removeEventListener('scroll', onEarlyScroll);
    };
  }, [skipIntro]);

  const introReady = introPhase === 'ready';
  const showIntroVeil = introPhase === 'pop' || introPhase === 'reveal';

  return (
    <MotionConfig reducedMotion="user">
      {/* overflow-x-clip preserves position: sticky on <Navbar /> and Section 3 horizontal pin */}
      <div className="relative min-h-screen overflow-x-clip bg-[#0f0f0f] text-white">
        {/* Soft Blurred Violet Ambient Light Background (#0f0f0f -> #261a45 -> #3b286b -> #6544b7) */}
        <AmbientBackground />

        {/* Dynamic Violet Cursor Spotlight */}
        <CursorSpotlight />

        {/* Custom Desktop Cursor powered by /cursor-asset.png */}
        <CustomCursor />

        {/* Intro Spotlight Veil (sits below z-40 sticky header lockup, dissolves cleanly on dock) */}
        {!skipIntro && (
          <motion.div
            initial={{ opacity: 0.9 }}
            animate={{ opacity: showIntroVeil ? 0.9 : 0 }}
            transition={{ duration: 0.82, ease: EASE_CINEMATIC }}
            className="pointer-events-none fixed inset-0 z-30"
            style={{
              background:
                'radial-gradient(circle at 50% 46%, rgba(101, 68, 183, 0.22) 0%, rgba(38, 26, 69, 0.36) 28%, rgba(15, 15, 15, 0.94) 58%, rgba(15, 15, 15, 0.99) 100%)',
            }}
            aria-hidden="true"
          />
        )}

        <Navbar introPhase={introPhase} skipIntro={skipIntro} />

        <main id="main-content" className="relative z-10">
          {/* Section 1: Hero */}
          <SectionTransition blurIn={false} blurOut showMistBridge={false}>
            <HeroSection introReady={introReady} skipIntro={skipIntro} />
          </SectionTransition>

          {/* Section 2: Windows Daemon + 6.67" Android Companion */}
          <SectionTransition>
            <ConsoleShowcase introReady={introReady} skipIntro={skipIntro} />
          </SectionTransition>

          {/* Section 3: Pinned Vertical-to-Horizontal Scroll Deck (kept unwrapped so sticky works natively) */}
          <WorkflowHorizontalSection />

          {/* Section 4: Local Safety Boundaries */}
          <SectionTransition>
            <SafetyBoundariesSection />
          </SectionTransition>

          {/* Section 5: 3-Step Setup */}
          <SectionTransition>
            <SetupStepsSection />
          </SectionTransition>

          {/* Section 6: Minimal Open-Source Closing & Footer */}
          <SectionTransition blurOut={false}>
            <FinalCtaSection />
          </SectionTransition>
        </main>

        {/* Bottom-Right Magnetic Back-to-Top Button */}
        <BackToTopButton />
      </div>
    </MotionConfig>
  );
};

export default App;
