import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, ChevronRight, Copy, Smartphone, Terminal, Unplug } from 'lucide-react';
import { SectionEyebrow } from '../ui/Primitives';
import { EASE_CINEMATIC, MagneticButton, REVEAL_VIEWPORT, SweepReveal } from '../ui/MotionPrimitives';

export const SetupStepsSection: React.FC = () => {
  const [autoStart, setAutoStart] = useState(true);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const hostCommand = autoStart ? 'npx filum setup' : 'npx filum start';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hostCommand);
    } catch {
      const el = document.createElement('textarea');
      el.value = hostCommand;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  };

  return (
    <section id="setup" className="relative z-10 mx-auto max-w-6xl px-6 py-20 md:py-28">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-xl">
          <SweepReveal direction="left" duration={0.7}>
            <SectionEyebrow label="Setup" tag="Open Source · MIT" />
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

        {/* Auto-Start vs Manual CLI toggle */}
        <div className="inline-flex items-center gap-1 self-start rounded-full border border-white/12 bg-white/[0.03] p-1 md:self-end">
          <button
            type="button"
            onClick={() => setAutoStart(true)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              autoStart ? 'bg-white text-black' : 'text-white/65 hover:text-white'
            }`}
          >
            Auto-Start
          </button>
          <button
            type="button"
            onClick={() => setAutoStart(false)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              !autoStart ? 'bg-white text-black' : 'text-white/65 hover:text-white'
            }`}
          >
            Manual CLI
          </button>
        </div>
      </div>

      {/* 3 Linear Glassmorphism Setup Step Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Step 01: Windows Daemon */}
        <motion.div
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
              Start the Windows daemon
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-white/60">
              {autoStart
                ? 'Run setup once to register Filum in your Windows user session, select your workspace folder, and verify GitHub.'
                : 'Start Filum on demand inside your active terminal window with zero startup entry.'}
            </p>
          </div>

          <div className="mt-6">
            <MagneticButton strength={0.24} maxOffset={8} className="w-full">
              <button
                type="button"
                onClick={() => void handleCopy()}
                aria-label={copiedCmd ? `Copied ${hostCommand}` : `Copy ${hostCommand}`}
                className="flex w-full items-center justify-between rounded-2xl border border-white/15 bg-[#0d0c12]/85 px-4 py-3 font-mono text-xs text-white/90 transition-colors hover:border-[#6544b7] hover:bg-[#261a45]/60 cursor-pointer"
              >
                <span translate="no">$ {hostCommand}</span>
                {copiedCmd ? (
                  <Check className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-white/50" aria-hidden="true" />
                )}
              </button>
            </MagneticButton>
          </div>
        </motion.div>

        {/* Step 02: Android App */}
        <motion.div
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
              Grab the latest Android APK from GitHub Releases and sign in with the same GitHub account you verified on
              your Windows host.
            </p>
          </div>

          <div className="mt-6">
            <MagneticButton strength={0.24} maxOffset={8} className="w-full">
              <a
                href="https://github.com/gosinbun/filum-app/releases"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition-all hover:bg-white/92 hover:shadow-[0_10px_28px_-8px_rgba(101,68,183,0.55)]"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>Download Android APK</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-[1.5px]"
                  aria-hidden="true"
                />
              </a>
            </MagneticButton>
          </div>
        </motion.div>

        {/* Step 03: Pair & Stop Anytime */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.76, delay: 0.2, ease: EASE_CINEMATIC }}
          className="liquid-glass flex flex-col justify-between rounded-[28px] p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#c4b1f8]">03</span>
              <Unplug className="h-4 w-4 text-white/45" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
              Code anywhere, stop anytime
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-white/60">
              Your phone connects straight to your active host. Press{' '}
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white/85">Ctrl+C</kbd> in
              your terminal anytime to end access immediately.
            </p>
          </div>

          <div className="mt-6">
            <MagneticButton strength={0.24} maxOffset={8} className="w-full">
              <a
                href="https://github.com/gosinbun/filum-app/releases"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-[#6544b7] hover:bg-[#261a45]/60"
              >
                <span>View GitHub Releases</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-[1.5px]"
                  aria-hidden="true"
                />
              </a>
            </MagneticButton>
          </div>
        </motion.div>
      </div>

      {/* Honest 1-line prerequisites */}
      <p className="mt-8 text-center font-mono text-[11px] text-white/45">
        Open-source MIT · Requires Windows, Node.js 22.5+, Antigravity or OpenCode CLI, and an Android device.
      </p>
    </section>
  );
};
