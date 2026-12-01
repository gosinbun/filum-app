import React from 'react';
import { motion } from 'motion/react';
import {
  ANDROID_DOWNLOAD_URL,
  FilumActionButton,
  SectionEyebrow,
  WINDOWS_DOWNLOAD_URL,
} from '../ui/Primitives';
import { EASE_CINEMATIC, MagneticButton, SweepReveal } from '../ui/MotionPrimitives';

interface HeroSectionProps {
  introReady: boolean;
  skipIntro?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ introReady, skipIntro = false }) => {
  const active = skipIntro || introReady;

  return (
    <section
      id="top"
      className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-6 pt-14 pb-16 text-center md:pt-24 md:pb-20"
    >
      <SweepReveal
        active={active}
        direction="center"
        delay={skipIntro ? 0 : 0.04}
        duration={skipIntro ? 0 : 0.72}
        y={10}
        className="mb-7"
      >
        <SectionEyebrow label="Local-First AI Console" tag="Windows + Android" />
      </SweepReveal>

      <h1 className="text-4xl font-semibold tracking-tight leading-[0.98] text-white md:text-7xl">
        <SweepReveal
          active={active}
          direction="left"
          delay={skipIntro ? 0 : 0.12}
          duration={skipIntro ? 0 : 0.86}
          y={16}
          className="block"
        >
          Your Desk.
        </SweepReveal>

        <SweepReveal
          active={active}
          direction="left"
          delay={skipIntro ? 0 : 0.26}
          duration={skipIntro ? 0 : 0.92}
          y={16}
          className="mt-1.5 block pb-1"
        >
          In Your Pocket.
        </SweepReveal>
      </h1>

      <SweepReveal
        active={active}
        direction="up"
        delay={skipIntro ? 0 : 0.42}
        duration={skipIntro ? 0 : 0.8}
        y={18}
        className="mt-7 max-w-md"
      >
        <p className="text-base leading-[1.55] text-white/65">
          Filum links your Android phone to the AI coding workflows on your home computer. Keep every repository,
          secret, and terminal session strictly on your own disk.
        </p>
      </SweepReveal>

      {/* Unified Two-Step Direct Download Dock (both pure crisp white, immediate download) */}
      <motion.div
        initial={skipIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={
          skipIntro
            ? { duration: 0 }
            : { duration: 0.78, delay: active ? 0.56 : 0, ease: EASE_CINEMATIC }
        }
        className="mt-9 flex flex-col items-center gap-3.5"
      >
        <span className="text-[11px] font-medium tracking-[0.14em] text-white/45 uppercase">
          Install both parts to pair
        </span>

        <div className="liquid-glass inline-flex flex-col items-center gap-2.5 rounded-[28px] p-2.5 sm:flex-row sm:rounded-full">
          <MagneticButton strength={0.3} maxOffset={11}>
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
            aria-label="plus"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#261a45]/85 text-xs font-semibold text-white/80"
          >
            +
          </span>

          <MagneticButton strength={0.3} maxOffset={11}>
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

        <span className="text-xs text-white/45">
          Runs locally on Windows · Android
        </span>
      </motion.div>
    </section>
  );
};
