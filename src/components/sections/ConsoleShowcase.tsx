import React, { useCallback, useState } from 'react';
import { ChevronDown, Minus, Plus, Smartphone, Square, Terminal, X } from 'lucide-react';
import { FilumMobilePhone, MobileNavTab } from '../ui/FilumMobilePhone';
import { GlassReveal, SweepReveal } from '../ui/MotionPrimitives';
import { SectionEyebrow } from '../ui/Primitives';

interface ConsoleShowcaseProps {
  introReady: boolean;
  skipIntro?: boolean;
}

const BANNER_ROW_COLORS = [
  '#F4F4F8',
  '#D6F4FF',
  '#A8C7FF',
  '#8594FF',
  '#736BE6',
  '#6544B7',
];

/**
 * 6-row pixel-block FILUM CLI banner matching the real Windows Daemon output
 * (white -> pale cyan -> periwinkle -> lavender -> #6544b7 violet).
 */
const FILUM_GRID = [
  '11110010010000010010010001',
  '10000010010000010010011011',
  '11100010010000010010010101',
  '10000010010000010010010001',
  '10000010010000010010010001',
  '10000010011110001100010001',
];

const FilumAsciiBanner: React.FC = React.memo(() => (
  <svg
    viewBox="0 0 260 60"
    className="h-11 w-auto max-w-full sm:h-14"
    role="img"
    aria-label="FILUM CLI banner"
  >
    {FILUM_GRID.map((row, r) =>
      row.split('').map((cell, c) =>
        cell === '1' ? (
          <rect
            key={`${r}-${c}`}
            x={c * 10}
            y={r * 10}
            width={10}
            height={10}
            fill={BANNER_ROW_COLORS[r]}
          />
        ) : null
      )
    )}
  </svg>
));

FilumAsciiBanner.displayName = 'FilumAsciiBanner';

const TOUR_TABS: Array<{ id: MobileNavTab; label: string; log: string }> = [
  { id: 'workspace', label: 'Workspace', log: 'Synced workspace telemetry & Overview cards' },
  { id: 'projects', label: 'Projects', log: 'Listed 6 local folders inside C:\\Users\\alex\\projects' },
  { id: 'sessions', label: 'Sessions', log: 'Loaded grouped session history for acme-web' },
  { id: 'settings', label: 'Settings', log: 'Verified paired profile & app preferences' },
];

export const ConsoleShowcase: React.FC<ConsoleShowcaseProps> = ({ introReady, skipIntro = false }) => {
  const [mobileTab, setMobileTab] = useState<MobileNavTab>('workspace');
  const [liveEvents, setLiveEvents] = useState<string[]>([
    'Connected to Android companion · WORKSTATION-01',
  ]);

  const active = skipIntro || introReady;

  const pushEvent = useCallback((msg: string) => {
    setLiveEvents((prev) => [msg, ...prev.filter((item) => item !== msg)].slice(0, 3));
  }, []);

  return (
    <section id="console" className="relative z-10 mx-auto max-w-6xl px-6 py-12 md:py-20">
      {/* Section Header clarifying Daemon + Mobile App (no desktop GUI app) */}
      <div className="mb-8 flex flex-col items-center text-center">
        <SweepReveal active={active} direction="center" delay={skipIntro ? 0 : 0.62} duration={0.72}>
          <SectionEyebrow label="Two Lightweight Pieces" tag="Daemon + Android" />
        </SweepReveal>
        <p className="mt-3 max-w-lg text-sm text-white/55">
          No heavy desktop app to install. Run the local Windows daemon in your terminal, then drive every folder and
          session from Android.
        </p>
      </div>

      {/* Unified Glassmorphism Card wrapping PC Daemon (Left) + Mobile App Demo (Right) */}
      <GlassReveal
        active={active}
        delay={skipIntro ? 0 : 0.72}
        duration={skipIntro ? 0 : 0.9}
        y={34}
        className="liquid-glass rounded-[32px] p-4 sm:p-6 lg:p-8"
      >
        <div className="grid min-w-0 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left 7 Columns: Authentic Windows Command Prompt Daemon Preview */}
          <div className="flex min-w-0 flex-col lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-white/85">
                <Terminal className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
                <span>Windows PC Host Daemon</span>
              </span>
            </div>

            {/* Windows Terminal Window */}
            <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0b0b0e]/95 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
              {/* Windows Terminal Tab Chrome */}
              <div className="flex h-9 items-center justify-between border-b border-white/[0.08] bg-[#18181d] px-2.5 text-[11px] text-white/75 select-none">
                <div className="flex min-w-0 items-center gap-1.5">
                  <div className="flex items-center gap-2 rounded-t-md bg-[#0b0b0e] px-3 py-1.5 text-[11px] font-medium text-white/90">
                    <span className="rounded-[2px] border border-white/25 px-1 font-mono text-[8px] text-white/75">
                      C:\
                    </span>
                    <span translate="no" className="truncate font-mono text-[10.5px]">
                      Command Prompt - filum-daemon.exe
                    </span>
                    <X className="ml-1 h-3 w-3 text-white/40" aria-hidden="true" />
                  </div>
                  <Plus className="ml-1 hidden h-3.5 w-3.5 text-white/45 sm:block" aria-hidden="true" />
                  <ChevronDown className="hidden h-3 w-3 text-white/40 sm:block" aria-hidden="true" />
                </div>

                <div className="hidden items-center gap-3 pr-1 text-white/50 sm:flex" aria-hidden="true">
                  <Minus className="h-3 w-3" />
                  <Square className="h-2.5 w-2.5" />
                  <X className="h-3.5 w-3.5" />
                </div>
              </div>

              {/* Terminal Body (100% safe generic placeholders — zero personal paths or backend leaks) */}
              <div
                translate="no"
                className="overflow-x-auto p-4 font-mono text-[10.5px] leading-[1.6] text-white/80 sm:p-5 sm:text-[11.5px]"
              >
                <div className="text-white/55">Microsoft Windows [Version 10.0.22631]</div>
                <div className="text-white/45">(c) Microsoft Corporation. All rights reserved.</div>

                <div className="mt-3 text-white/80">
                  <span className="text-white/50">C:\Users\alex&gt;</span>cd /d &quot;C:\Users\alex\projects&quot;
                </div>
                <div className="mt-1 text-white/95">
                  <span className="text-white/50">C:\Users\alex\projects&gt;</span>filum-daemon.exe
                </div>

                {/* Iconic FILUM Pixel-Block Gradient Banner */}
                <div className="my-4">
                  <FilumAsciiBanner />
                </div>

                {/* Startup Verification Checklist */}
                <div className="space-y-1">
                  <div>
                    <span className="text-[#9b7ce8]">◆</span>{' '}
                    <strong className="font-semibold text-white">Filum</strong>{' '}
                    <span className="text-white/55">— Local Workstation Daemon · v1.0.0</span>
                  </div>
                  <div>
                    <span className="text-[#c4b1f8]">✓</span> GitHub owner verified:{' '}
                    <strong className="text-white">@alexdev</strong>{' '}
                    <span className="text-white/45">(paired identity)</span>
                  </div>
                  <div>
                    <span className="text-[#c4b1f8]">✓</span> CLI providers ready:{' '}
                    <span className="text-white">Antigravity, OpenCode</span>
                  </div>
                  <div>
                    <span className="text-[#c4b1f8]">✓</span> Synced live AI models{' '}
                    <span className="text-white/55">(Antigravity · OpenCode)</span>
                  </div>
                  <div>
                    <span className="text-[#c4b1f8]">✓</span> Secure link active:{' '}
                    <span className="text-[#c4b1f8]">ready for Android companion</span>
                  </div>
                </div>

                {/* Boxed Daemon Running Summary (mirrors real CLI box) */}
                <div className="mt-4 rounded-lg border border-white/15 bg-white/[0.02] p-3.5">
                  <div className="-mt-6 mb-2 inline-block bg-[#0b0b0e] px-1.5 text-[10px] text-white/55">
                    Filum Daemon Running
                  </div>
                  <div className="grid grid-cols-[92px_1fr] gap-x-3 gap-y-1 text-[10.5px] sm:grid-cols-[106px_1fr] sm:text-[11px]">
                    <span className="text-white/45">Status</span>
                    <span className="text-white">
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#9b7ce8] align-middle" />
                      Online &amp; ready for mobile app
                    </span>

                    <span className="text-white/45">Host</span>
                    <span className="text-white">WORKSTATION-01 (Windows)</span>

                    <span className="text-white/45">Account</span>
                    <span className="text-white">@alexdev (Verified owner)</span>

                    <span className="text-white/45">Workspace</span>
                    <span className="truncate text-white">C:\Users\alex\projects</span>

                    <span className="text-white/45">Providers</span>
                    <span className="text-white">Antigravity · OpenCode</span>

                    <span className="text-white/45">Boundary</span>
                    <span className="text-[#c4b1f8]">100% Local Disk · Sandbox Active</span>
                  </div>
                </div>

                {/* Live Activity synced with the Android Phone Preview */}
                <div className="mt-3.5 border-t border-white/[0.08] pt-3">
                  <div className="text-[10px] text-white/45">
                    Open the Filum Android app to connect. Press Ctrl+C to stop.
                  </div>
                  <div className="mt-2 space-y-1">
                    {liveEvents.map((evt, idx) => (
                      <div
                        key={evt}
                        className={`flex items-center gap-2 text-[10.5px] ${
                          idx === 0 ? 'text-[#d5c6ff]' : 'text-white/45'
                        }`}
                      >
                        <span className={idx === 0 ? 'text-[#c4b1f8]' : 'text-white/30'}>▸</span>
                        <span className="truncate">{evt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Tab Switcher to explore the 4 Mobile Screens from referensi_2.mp4 */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-[11px] text-white/50">Try the paired Android screens:</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {TOUR_TABS.map((t) => {
                  const isActive = mobileTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setMobileTab(t.id);
                        pushEvent(t.log);
                      }}
                      className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-black'
                          : 'border border-white/12 bg-white/[0.04] text-white/70 hover:border-[#6544b7]/70 hover:text-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Interactive 6.67-inch Android App Demo (matching referensi_2.mp4) */}
          <div className="flex min-w-0 flex-col items-center justify-center lg:col-span-5">
            <div className="mb-3 flex w-full max-w-[308px] items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85">
                <Smartphone className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
                <span>Android Companion</span>
              </span>
              <span className="font-mono text-[10px] text-white/45">Interactive · 6.67&quot;</span>
            </div>

            <FilumMobilePhone
              activeTab={mobileTab}
              onTabChange={setMobileTab}
              onEvent={pushEvent}
            />
          </div>
        </div>
      </GlassReveal>
    </section>
  );
};

export default ConsoleShowcase;
