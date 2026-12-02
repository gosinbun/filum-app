import React from 'react';
import { m } from 'motion/react';
import { BookOpen, ChevronRight, Download, Smartphone, Terminal } from 'lucide-react';
import {
  ANDROID_DOWNLOAD_URL,
  SectionEyebrow,
  WINDOWS_DOWNLOAD_URL,
} from '../ui/Primitives';
import { EASE_CINEMATIC, MagneticButton, REVEAL_VIEWPORT, SweepReveal } from '../ui/MotionPrimitives';

interface SetupStepsSectionProps {
  onOpenGuide: () => void;
}

export const SetupStepsSection: React.FC<SetupStepsSectionProps> = ({ onOpenGuide }) => {
  return (
    <section id="setup" className="relative z-10 mx-auto max-w-6xl px-6 py-20 md:py-28">
      <div className="mb-12 max-w-xl">
        <SweepReveal direction="left" duration={0.7}>
          <SectionEyebrow label="Setup" tag="Direct Download · MIT" />
        </SweepReveal>

        <h2 className="mt-5 text-3xl font-semibold tracking-tight leading-[1.04] text-white md:text-5xl">
          <SweepReveal direction="left" delay={0.08} duration={0.82}>
            Paired in three
          </SweepReveal>
          <SweepReveal direction="left" delay={0.18} duration={0.86}>
            simple steps.
          </SweepReveal>
        </h2>
      </div>

      {/* 3 Linear Glassmorphism Setup Step Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Step 01: Windows Daemon .exe */}
        <m.div
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.76, delay: 0, ease: EASE_CINEMATIC }}
          className="liquid-glass flex flex-col justify-between rounded-[28px] p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#c4b1f8]">01</span>
              <Terminal className="h-4 w-4 text-white/45" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
              Download the Windows daemon
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-white/60">
              Download and run{' '}
              <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white/85">
                Filum-Setup.exe
              </code>{' '}
              on Windows, choose your workspace folder, and verify your GitHub account.
            </p>
          </div>

          <div className="mt-6">
            <MagneticButton strength={0.24} maxOffset={8} className="w-full">
              <a
                href={WINDOWS_DOWNLOAD_URL}
                download="Filum-Setup.exe"
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition-all hover:bg-white/92 hover:shadow-[0_10px_28px_-8px_rgba(101,68,183,0.55)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Windows (.exe)</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-[1.5px]"
                  aria-hidden="true"
                />
              </a>
            </MagneticButton>
          </div>
        </m.div>

        {/* Step 02: Android App .apk */}
        <m.div
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.76, delay: 0.1, ease: EASE_CINEMATIC }}
          className="liquid-glass flex flex-col justify-between rounded-[28px] p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#c4b1f8]">02</span>
              <Smartphone className="h-4 w-4 text-white/45" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
              Install the Android app
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-white/60">
              Download{' '}
              <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white/85">
                Filum.apk
              </code>{' '}
              on your Android phone and sign in with the same GitHub account you verified on Windows.
            </p>
          </div>

          <div className="mt-6">
            <MagneticButton strength={0.24} maxOffset={8} className="w-full">
              <a
                href={ANDROID_DOWNLOAD_URL}
                download="Filum.apk"
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition-all hover:bg-white/92 hover:shadow-[0_10px_28px_-8px_rgba(101,68,183,0.55)]"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>Download Android (.apk)</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-[1.5px]"
                  aria-hidden="true"
                />
              </a>
            </MagneticButton>
          </div>
        </m.div>

        {/* Step 03: Desktop Setup Guide (navigates to /guide) */}
        <m.div
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.76, delay: 0.2, ease: EASE_CINEMATIC }}
          className="liquid-glass flex flex-col justify-between rounded-[28px] p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#c4b1f8]">03</span>
              <BookOpen className="h-4 w-4 text-white/45" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
              Desktop setup guide
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-white/60">
              Need a step-by-step walkthrough? Follow our desktop guide to install the daemon, configure your workspace,
              and pair with Android in minutes.
            </p>
          </div>

          <div className="mt-6">
            <MagneticButton strength={0.24} maxOffset={8} className="w-full">
              <a
                href="/guide"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenGuide();
                  }
                }}
                className="group flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-[#6544b7] hover:bg-[#261a45]/60"
              >
                <span>Open Setup Guide</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-[1.5px]"
                  aria-hidden="true"
                />
              </a>
            </MagneticButton>
          </div>
        </m.div>
      </div>

      {/* Honest 1-line prerequisites */}
      <p className="mt-8 text-center font-mono text-[11px] text-white/45">
        Open-source MIT · Requires Windows (.exe), Antigravity or OpenCode CLI, and an Android device.
      </p>
    </section>
  );
};

export default SetupStepsSection;
