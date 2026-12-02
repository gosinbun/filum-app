import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
import { Navbar } from './components/sections/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { IntroPhase } from './components/ui/Primitives';
import { EASE_CINEMATIC, SectionTransition } from './components/ui/MotionPrimitives';
import {
  AmbientBackground,
  BackToTopButton,
  CursorSpotlight,
  CustomCursor,
} from './components/ui/AmbientExperience';

// Code-split below-the-fold sections & dedicated /guide page so initial landing chunk stays minimal
const loadConsoleShowcase = () => import('./components/sections/ConsoleShowcase');
const loadWorkflowHorizontal = () => import('./components/sections/WorkflowHorizontalSection');
const loadSafetyBoundaries = () => import('./components/sections/SafetyBoundariesSection');
const loadSetupSteps = () => import('./components/sections/SetupStepsSection');
const loadFinalCta = () => import('./components/sections/FinalCtaSection');
const loadSetupGuidePage = () => import('./components/pages/SetupGuidePage');

const ConsoleShowcase = lazy(loadConsoleShowcase);
const WorkflowHorizontalSection = lazy(loadWorkflowHorizontal);
const SafetyBoundariesSection = lazy(loadSafetyBoundaries);
const SetupStepsSection = lazy(loadSetupSteps);
const FinalCtaSection = lazy(loadFinalCta);
const SetupGuidePage = lazy(loadSetupGuidePage);

type RoutePath = '/' | '/guide';

function resolveRoute(): RoutePath {
  if (typeof window === 'undefined') return '/';
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/guide' ? '/guide' : '/';
}

const SectionFallback: React.FC<{ minHeight: string }> = ({ minHeight }) => (
  <div className="mx-auto max-w-6xl px-6 py-16" style={{ minHeight }} aria-hidden="true" />
);

export const App: React.FC = () => {
  const [route, setRoute] = useState<RoutePath>(resolveRoute);

  const [skipIntro, setSkipIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrolled = window.scrollY > 40;
    const isSubpage = resolveRoute() !== '/';
    return reduced || scrolled || isSubpage;
  });

  const [introPhase, setIntroPhase] = useState<IntroPhase>(() => (skipIntro ? 'ready' : 'pop'));

  const navigate = useCallback((next: RoutePath) => {
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setSkipIntro(true);
    setIntroPhase('ready');
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setSkipIntro(true);
      setIntroPhase('ready');
      setRoute(resolveRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title =
      route === '/guide'
        ? 'Desktop Setup Guide — Filum'
        : 'Filum — Your Desk. In Your Pocket.';
  }, [route]);

  // Four-beat intro choreography (runs only on initial top load of `/`):
  useEffect(() => {
    if (skipIntro || route !== '/') return;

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
  }, [skipIntro, route]);

  // Detect mid/low-end hardware once on mount to enable adaptive lightweight glass on moving rails
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
    const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (lowCores || lowMemory || isCoarse) {
      document.documentElement.classList.add('perf-lite');
    }
    return () => {
      document.documentElement.classList.remove('perf-lite');
    };
  }, []);

  // Warm-preload below-the-fold chunks during browser idle time after first paint
  useEffect(() => {
    if (route !== '/') return;
    const preload = () => {
      void loadConsoleShowcase();
      void loadWorkflowHorizontal();
      void loadSafetyBoundaries();
      void loadSetupSteps();
      void loadFinalCta();
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(preload, { timeout: 1800 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(preload, 600);
    return () => window.clearTimeout(timer);
  }, [route]);

  const introReady = introPhase === 'ready';
  const showIntroVeil = !skipIntro && route === '/' && (introPhase === 'pop' || introPhase === 'reveal');

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        {/* overflow-x-clip preserves position: sticky on <Navbar /> and Section 3 horizontal pin */}
        <div className="relative min-h-screen overflow-x-clip bg-[#0f0f0f] text-white">
          {/* Static hardware-cached ambient violet light field */}
          <AmbientBackground />

          {/* Compositor-only GPU Cursor Spotlight */}
          <CursorSpotlight />

          {/* Custom Desktop Cursor powered by pre-baked /cursor-asset.png */}
          <CustomCursor />

          {route === '/guide' ? (
            <Suspense fallback={<SectionFallback minHeight="100vh" />}>
              <SetupGuidePage onBackHome={() => navigate('/')} />
            </Suspense>
          ) : (
            <>
              {/* Intro Spotlight Veil (sits below z-40 sticky header lockup, dissolves cleanly on dock) */}
              {!skipIntro && (
                <m.div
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
                  <Suspense fallback={<SectionFallback minHeight="720px" />}>
                    <ConsoleShowcase introReady={introReady} skipIntro={skipIntro} />
                  </Suspense>
                </SectionTransition>

                {/* Section 3: Pinned Vertical-to-Horizontal Scroll Deck */}
                <Suspense fallback={<SectionFallback minHeight="100vh" />}>
                  <WorkflowHorizontalSection />
                </Suspense>

                {/* Section 4: Local Safety Boundaries */}
                <SectionTransition defer>
                  <Suspense fallback={<SectionFallback minHeight="540px" />}>
                    <SafetyBoundariesSection />
                  </Suspense>
                </SectionTransition>

                {/* Section 5: 3-Step Setup + Desktop Guide Card */}
                <SectionTransition defer>
                  <Suspense fallback={<SectionFallback minHeight="520px" />}>
                    <SetupStepsSection onOpenGuide={() => navigate('/guide')} />
                  </Suspense>
                </SectionTransition>

                {/* Section 6: Minimal Open-Source Closing & Footer */}
                <SectionTransition blurOut={false} defer>
                  <Suspense fallback={<SectionFallback minHeight="440px" />}>
                    <FinalCtaSection />
                  </Suspense>
                </SectionTransition>
              </main>
            </>
          )}

          {/* Bottom-Right Magnetic Back-to-Top Button */}
          <BackToTopButton />
        </div>
      </LazyMotion>
    </MotionConfig>
  );
};

export default App;
