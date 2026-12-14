import React, { useMemo } from 'react';
import { m } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import {
  ANDROID_DOWNLOAD_URL,
  FilumActionButton,
  getWindowsTerminalCommands,
  RELEASES_PAGE_URL,
  WINDOWS_DOWNLOAD_URL,
} from '../ui/Primitives';
import { InlineCopyButton } from '../ui/TerminalCommandBox';
import { EASE_CINEMATIC, GlassReveal, MagneticButton, REVEAL_VIEWPORT, SweepReveal } from '../ui/MotionPrimitives';

export const FinalCtaSection: React.FC = () => {
  const terminalCmd = useMemo(() => getWindowsTerminalCommands().install, []);

  return (
    <section id="cta" className="relative z-10 mx-auto max-w-6xl px-6 py-20 md:py-32">
      <GlassReveal
        duration={0.85}
        y={32}
        className="liquid-glass relative overflow-hidden rounded-3xl px-8 py-16 text-center md:py-24"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(620px circle at 50% 0%, rgba(101, 68, 183, 0.32), rgba(38, 26, 69, 0.14) 50%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10">
          <h2 className="text-4xl font-semibold tracking-tight leading-[1.02] text-white md:text-6xl">
            <SweepReveal direction="left" delay={0.08} duration={0.82} className="block">
              Leave the desk.
            </SweepReveal>
            <SweepReveal direction="left" delay={0.2} duration={0.88} className="block">
              Keep the momentum.
            </SweepReveal>
          </h2>

          <SweepReveal direction="up" delay={0.32} duration={0.76} className="mx-auto mt-6 max-w-md">
            <p className="text-sm leading-[1.6] text-white/65">
              Download the Windows daemon installer and Android companion together to stay connected to your codebase
              from anywhere.
            </p>
          </SweepReveal>

          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.72, delay: 0.42, ease: EASE_CINEMATIC }}
            className="mt-8 flex flex-col items-center gap-4"
          >
            <div className="inline-flex flex-col items-center gap-2.5 sm:flex-row">
              <MagneticButton strength={0.28} maxOffset={10}>
                <FilumActionButton
                  stepLabel="1 · Windows"
                  label="Get Daemon (.exe)"
                  href={WINDOWS_DOWNLOAD_URL}
                  download="Filum-Setup.exe"
                  variant="primary"
                  icon="download"
                />
              </MagneticButton>
              <span
                aria-hidden="true"
                className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-[#261a45]/80 text-xs font-semibold text-white/75"
              >
                +
              </span>
              <MagneticButton strength={0.28} maxOffset={10}>
                <FilumActionButton
                  stepLabel="2 · Android"
                  label="Get Android (.apk)"
                  href={ANDROID_DOWNLOAD_URL}
                  download="Filum.apk"
                  variant="primary"
                  icon="android"
                />
              </MagneticButton>
            </div>

            {/* Compact 1-Click Terminal Copy Pill */}
            <div className="mt-1 flex w-full max-w-full items-center justify-between gap-3 rounded-full border border-white/12 bg-[#0b0a10]/85 py-1.5 pr-1.5 pl-4 transition-colors hover:border-[#6544b7]/60 sm:w-auto">
              <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden font-mono text-[11.5px]">
                <span className="shrink-0 font-semibold text-[#c4b1f8] select-none" aria-hidden="true">
                  &gt;
                </span>
                <code translate="no" className="truncate text-white/85 select-all sm:overflow-visible sm:text-clip">
                  {terminalCmd}
                </code>
              </div>
              <InlineCopyButton text={terminalCmd} compact />
            </div>

            <MagneticButton strength={0.22} maxOffset={8}>
              <a
                href={RELEASES_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-white/60 transition-colors hover:text-white"
              >
                <span>View Release Notes on GitHub</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </MagneticButton>
          </m.div>
        </div>
      </GlassReveal>

      <m.footer
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={REVEAL_VIEWPORT}
        transition={{ duration: 0.65, delay: 0.12, ease: EASE_CINEMATIC }}
        className="mt-12 flex flex-wrap items-center justify-between gap-4 pt-4 text-xs text-white/45"
      >
        <span>© 2026 Filum · Open-Source MIT License</span>
        <span>Runs locally on Windows · Android</span>
      </m.footer>
    </section>
  );
};

export default FinalCtaSection;
