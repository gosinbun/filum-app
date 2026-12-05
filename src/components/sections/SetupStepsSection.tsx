import React from 'react';
import { m } from 'motion/react';
import { BookOpen, ChevronRight, Download, Smartphone, Terminal } from 'lucide-react';
import {
  ANDROID_DOWNLOAD_URL,
  SectionEyebrow,
  WINDOWS_DOWNLOAD_URL,
} from '../ui/Primitives';
import { WindowsInstallCommandBox } from '../ui/TerminalCommandBox';
import { EASE_CINEMATIC, MagneticButton, REVEAL_VIEWPORT, SweepReveal } from '../ui/MotionPrimitives';

interface SetupStepsSectionProps {
  onOpenGuide: () => void;
}

export const SetupStepsSection: React.FC<SetupStepsSectionProps> = ({ onOpenGuide }) => {
  return (
    <section id="setup" className="relative z-10 mx-auto max-w-6xl px-6 py-20 md:py-28">
      <div className="mb-12 max-w-xl">
        <SweepReveal direction="left" duration={0.7}>
          <SectionEyebrow label="Setup" tag="Terminal or .exe · MIT" />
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
        {/* Step 01: Windows Daemon .exe or Terminal */}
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
              Install the Windows daemon
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-white/60">
              Run{' '}
              <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white/85">
                Filum-Setup.exe
              </code>{' '}
              or use the one-line PowerShell installer below, then pick your workspace folder and verify GitHub.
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
              Need terminal flags, CLI commands, or a full walkthrough? Follow our desktop guide to install, configure
              your workspace, and pair in minutes.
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

      {/* Full-Width Windows One-Line Terminal Installer Dock */}
      <m.div
        initial={{ opacity: 0, y: 24, scale: 0.99 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={REVEAL_VIEWPORT}
        transition={{ duration: 0.78, delay: 0.14, ease: EASE_CINEMATIC }}
        className="liquid-glass mt-6 rounded-[28px] p-6 sm:p-7"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#c4b1f8] uppercase">
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Windows One-Line Terminal Installer</span>
            </div>
            <h3 className="mt-2 text-lg font-semibold tracking-tight text-white sm:text-xl">
              Prefer installing from PowerShell or CMD?
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-white/60">
              Downloads the latest Windows release headlessly, adds{' '}
              <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white/90">
                filum
              </code>{' '}
              to your active session PATH, and starts the tray—no admin prompt needed.
            </p>
          </div>

          <div className="min-w-0 flex-1 lg:max-w-2xl">
            <WindowsInstallCommandBox />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] text-white/50">
            <span>No admin required</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span>Auto-resolves latest GitHub Release</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span>
              Next:{' '}
              <code translate="no" className="text-[#c4b1f8]">
                filum setup
              </code>
            </span>
          </div>

          <a
            href="/guide"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onOpenGuide();
              }
            }}
            className="group inline-flex items-center gap-1 font-medium text-[#c4b1f8] transition-colors hover:text-white"
          >
            <span>Terminal flags &amp; full guide</span>
            <ChevronRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-[1.5px]"
              aria-hidden="true"
            />
          </a>
        </div>
      </m.div>

      {/* Honest 1-line prerequisites */}
      <p className="mt-8 text-center font-mono text-[11px] text-white/45">
        Open-source MIT · Requires Windows (PowerShell or .exe), Antigravity or OpenCode CLI, and an Android device.
      </p>
    </section>
  );
};

export default SetupStepsSection;
