import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  BatteryFull,
  ChevronDown,
  ChevronUp,
  Eye,
  GitCompareArrows,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Square,
  Terminal,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { FilumMobilePhone, MobileNavTab } from '../ui/FilumMobilePhone';
import { IntroPhase, SectionEyebrow } from '../ui/Primitives';
import { EASE_CINEMATIC, SweepReveal } from '../ui/MotionPrimitives';

interface HeroToConsoleStageProps {
  introPhase: IntroPhase;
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

const FILUM_GRID = [
  '11110010010000010010010001',
  '10000010010000010010011011',
  '11100010010000010010010101',
  '10000010010000010010010001',
  '10000010010000010010010001',
  '10000010011110001100010001',
];

const FilumAsciiBanner: React.FC<{ compact?: boolean }> = React.memo(({ compact = false }) => (
  <svg
    viewBox="0 0 260 60"
    className={compact ? 'h-8 w-auto max-w-full sm:h-9' : 'h-10 w-auto max-w-full sm:h-12 xl:h-14'}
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

/**
 * 4 crisp vector taskbar icons requested by user for the Windows 11 monitor desktop:
 * Windows 11, File Explorer, VS Code, and Chrome.
 */
const Win11LogoIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
    <rect x="1.5" y="1.5" width="5.8" height="5.8" rx="0.8" fill="#52c7ff" />
    <rect x="8.7" y="1.5" width="5.8" height="5.8" rx="0.8" fill="#32b2fa" />
    <rect x="1.5" y="8.7" width="5.8" height="5.8" rx="0.8" fill="#239be8" />
    <rect x="8.7" y="8.7" width="5.8" height="5.8" rx="0.8" fill="#0f7cd6" />
  </svg>
);

const Win11ExplorerIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
    <path
      d="M1.8 4.2A1.2 1.2 0 0 1 3 3h3.2l1.2 1.2H13a1.2 1.2 0 0 1 1.2 1.2v6.4A1.2 1.2 0 0 1 13 13H3a1.2 1.2 0 0 1-1.2-1.2V4.2Z"
      fill="#f5c249"
    />
    <path d="M1.8 6h12.4v5.8A1.2 1.2 0 0 1 13 13H3a1.2 1.2 0 0 1-1.2-1.2V6Z" fill="#eab026" />
    <rect x="5" y="11.4" width="6" height="1.6" rx="0.6" fill="#2f80ed" />
  </svg>
);

const VsCodeIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
    <path d="M11.6 1.6 5.6 7.1 2.9 5.1 1.8 6l2.4 2-2.4 2 1.1.9 2.7-2 6 5.5 2.6-1.2V2.8l-2.6-1.2Z" fill="#23a9f2" />
    <path d="M11.6 4.4 7.7 8l3.9 3.6V4.4Z" fill="#0d0c13" />
    <path d="M11.6 1.6 14.2 2.8v10.4l-2.6 1.2V1.6Z" fill="#007acc" />
  </svg>
);

const ChromeIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
    <circle cx="8" cy="8" r="6.5" fill="#fbbc05" />
    <path d="M8 1.5A6.5 6.5 0 0 1 14 5.2H8a2.8 2.8 0 0 0-2.4 1.4L2.6 4.4A6.5 6.5 0 0 1 8 1.5Z" fill="#ea4335" />
    <path d="M2.6 4.4 5.6 9.6A2.8 2.8 0 0 0 8 10.8l-2.2 3.4A6.5 6.5 0 0 1 2.6 4.4Z" fill="#34a853" />
    <circle cx="8" cy="8" r="2.9" fill="#ffffff" />
    <circle cx="8" cy="8" r="2.1" fill="#4285f4" />
  </svg>
);

/**
 * 6 floating rounded-square Filum feature cards flanking the Hero monitor on desktop.
 * Tossed in from left & right edges synchronously with the logo intro dock beat.
 */
interface FlankCardSpec {
  id: string;
  label: string;
  side: 'left' | 'right';
  Icon: React.FC<{ className?: string }>;
  posClass: string;
  restRotate: number;
  tossX: number;
  tossY: number;
  tossRotate: number;
  tossDelay: number;
  floatDuration: string;
  floatDelay: string;
}

const FLANK_CARDS: FlankCardSpec[] = [
  {
    id: 'diff',
    label: 'Diff',
    side: 'left',
    Icon: GitCompareArrows,
    posClass: 'left-[5%] top-[15%] xl:left-[9%]',
    restRotate: -8,
    tossX: -260,
    tossY: -36,
    tossRotate: -32,
    tossDelay: 0.04,
    floatDuration: '5.4s',
    floatDelay: '0s',
  },
  {
    id: 'preview',
    label: 'Preview',
    side: 'left',
    Icon: Eye,
    posClass: 'left-[2.5%] top-[44%] xl:left-[5%]',
    restRotate: 5,
    tossX: -280,
    tossY: 18,
    tossRotate: -22,
    tossDelay: 0.14,
    floatDuration: '6.2s',
    floatDelay: '-1.6s',
  },
  {
    id: 'command',
    label: 'Approve',
    side: 'left',
    Icon: Terminal,
    posClass: 'left-[6.5%] top-[72%] xl:left-[10.5%]',
    restRotate: -5,
    tossX: -240,
    tossY: 56,
    tossRotate: -28,
    tossDelay: 0.24,
    floatDuration: '5.8s',
    floatDelay: '-3.1s',
  },
  {
    id: 'providers',
    label: 'Models',
    side: 'right',
    Icon: SlidersHorizontal,
    posClass: 'right-[5%] top-[14%] xl:right-[9%]',
    restRotate: 7,
    tossX: 260,
    tossY: -32,
    tossRotate: 32,
    tossDelay: 0.08,
    floatDuration: '5.9s',
    floatDelay: '-0.8s',
  },
  {
    id: 'safety',
    label: 'Sandbox',
    side: 'right',
    Icon: ShieldCheck,
    posClass: 'right-[2.5%] top-[44%] xl:right-[5%]',
    restRotate: -6,
    tossX: 280,
    tossY: 20,
    tossRotate: 24,
    tossDelay: 0.18,
    floatDuration: '5.2s',
    floatDelay: '-2.4s',
  },
  {
    id: 'undo',
    label: 'Undo',
    side: 'right',
    Icon: RotateCcw,
    posClass: 'right-[6.5%] top-[72%] xl:right-[10.5%]',
    restRotate: 6,
    tossX: 240,
    tossY: 54,
    tossRotate: 28,
    tossDelay: 0.28,
    floatDuration: '6.5s',
    floatDelay: '-3.8s',
  },
];

/**
 * Studio Desktop Monitor showing an authentic dark Windows 11 desktop
 * with the Filum Daemon Status terminal window (100% sanitized placeholders)
 * and the 4 requested Windows 11 taskbar icons (Windows, File Explorer, VS Code, Chrome).
 */
const DesktopMonitorVisual: React.FC = React.memo(() => (
  <div className="relative mx-auto flex w-full max-w-[740px] flex-col items-center select-none">
    {/* Soft violet screen reflection glow behind bezel */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10"
      style={{
        background:
          'radial-gradient(ellipse 68% 60% at 50% 48%, rgba(101, 68, 183, 0.30) 0%, rgba(59, 40, 107, 0.14) 48%, rgba(15, 15, 15, 0) 76%)',
      }}
    />

    {/* Monitor Frame */}
    <div className="w-full rounded-[22px] border border-white/15 bg-gradient-to-b from-[#23212c] to-[#111017] p-[10px] shadow-[0_36px_90px_-24px_rgba(0,0,0,0.95)] ring-1 ring-white/[0.06] sm:rounded-[26px] sm:p-3">
      {/* Inner 16:10 Windows 11 Display Glass */}
      <div
        className="relative flex aspect-[16/10] w-full flex-col overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#0b0a12]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 75% 65% at 72% 28%, rgba(101, 68, 183, 0.28) 0%, rgba(38, 26, 69, 0.22) 45%, rgba(11, 10, 18, 0.96) 82%), radial-gradient(ellipse 60% 55% at 22% 76%, rgba(59, 40, 107, 0.24) 0%, rgba(11, 10, 18, 0) 72%)',
        }}
      >
        {/* Subtle Windows 11 dark bloom contour arc behind terminal */}
        <svg
          aria-hidden="true"
          viewBox="0 0 640 360"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          preserveAspectRatio="none"
        >
          <path
            d="M-30 290 C 120 140, 290 320, 460 130 C 540 45, 610 110, 670 60 L 670 380 L -30 380 Z"
            fill="rgba(101, 68, 183, 0.14)"
          />
          <path
            d="M-20 245 C 140 165, 310 275, 495 145 C 575 90, 625 140, 670 110"
            fill="none"
            stroke="rgba(196, 177, 248, 0.16)"
            strokeWidth="1.2"
          />
        </svg>

        {/* Desktop Workspace Area with Floating Windows Terminal ("Filum Daemon - status") */}
        <div className="relative flex flex-1 items-center justify-center p-3 sm:p-5">
          <div className="w-full max-w-[92%] overflow-hidden rounded-[10px] border border-white/15 bg-[#0c0c10]/95 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.95)]">
            {/* Windows 11 Terminal Title Bar */}
            <div className="flex h-7 items-center justify-between border-b border-white/[0.08] bg-[#1a1a21] px-2 text-[9.5px] text-white/75">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1.5 rounded-t-md bg-[#0c0c10] px-2.5 py-1 text-[9.5px] font-medium text-white/90">
                  <span className="rounded-[2px] border border-white/25 px-1 font-mono text-[7px] text-white/75">
                    &gt;_
                  </span>
                  <span translate="no" className="font-mono text-[9px] sm:text-[9.5px]">
                    Filum Daemon - status
                  </span>
                  <X className="ml-1 h-2.5 w-2.5 text-white/40" aria-hidden="true" />
                </div>
                <Plus className="h-2.5 w-2.5 text-white/45" aria-hidden="true" />
                <ChevronDown className="h-2.5 w-2.5 text-white/35" aria-hidden="true" />
              </div>

              <div className="flex items-center gap-2.5 pr-1 text-white/45" aria-hidden="true">
                <Minus className="h-2.5 w-2.5" />
                <Square className="h-2 w-2" />
                <X className="h-2.5 w-2.5" />
              </div>
            </div>

            {/* Filum PC Host Status Body (100% Sanitized Placeholders) */}
            <div
              translate="no"
              className="p-3 text-left font-mono text-[8.5px] leading-[1.48] text-white/80 sm:p-4 sm:text-[9.5px]"
            >
              <div className="mb-2.5">
                <FilumAsciiBanner compact />
              </div>

              <div className="mb-2 text-[9px] sm:text-[10px]">
                <span className="text-[#9b7ce8]">◆</span>{' '}
                <strong className="font-semibold text-white">Filum</strong>{' '}
                <span className="text-white/55">— PC Host Status · v1.0.0</span>
              </div>

              <div className="rounded-md border border-white/15 bg-white/[0.02] px-2.5 py-2">
                <div className="-mt-4 mb-1 inline-block bg-[#0c0c10] px-1.5 text-[8px] text-white/50 sm:text-[8.5px]">
                  Host Configuration
                </div>
                <div className="grid grid-cols-[72px_1fr] gap-x-2 gap-y-0.5 text-[8px] sm:grid-cols-[84px_1fr] sm:text-[9px]">
                  <span className="text-white/45">Pairing</span>
                  <span className="truncate text-white">
                    <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#9b7ce8] align-middle" />
                    <strong className="font-semibold text-[#d5c6ff]">@alexdev</strong>{' '}
                    <span className="text-white/45">(PAT)</span>
                  </span>

                  <span className="text-white/45">Host ID</span>
                  <span className="truncate text-[#a8c7ff]">workstation-01-local</span>

                  <span className="text-white/45">Workspace</span>
                  <span className="truncate font-semibold text-white">C:\Users\alex\projects</span>

                  <span className="text-white/45">Local Bind</span>
                  <span className="truncate text-white/70">http://127.0.0.1:45890</span>

                  <span className="text-white/45">Antigravity</span>
                  <span className="truncate text-white/65">C:\Users\alex\AppData\Local\agy\bin\agy.exe</span>

                  <span className="text-white/45">OpenCode</span>
                  <span className="truncate text-white/65">C:\Users\alex\AppData\Roaming\npm\opencode</span>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-1 text-[8.5px] text-white/65 sm:text-[9.5px]">
                <span>Press any key to continue . . .</span>
                <span className="inline-block h-3 w-[1.5px] bg-white/75" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        {/* Authentic Windows 11 Bottom Taskbar (ONLY Windows, File Explorer, VS Code, Chrome) */}
        <div className="relative z-10 grid h-8 grid-cols-3 items-center border-t border-white/[0.08] bg-[#121218]/92 px-3 text-[8.5px] text-white/70">
          <div aria-hidden="true" />

          {/* Centered 4 Taskbar Icons */}
          <div className="flex items-center justify-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.04]">
              <Win11LogoIcon />
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.04]">
              <Win11ExplorerIcon />
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.04]">
              <VsCodeIcon />
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.04]">
              <ChromeIcon />
            </span>
          </div>

          {/* Right Windows 11 System Tray */}
          <div className="flex items-center justify-end gap-2 font-mono text-[8px] text-white/65 tabular-nums">
            <ChevronUp className="hidden h-2.5 w-2.5 text-white/45 sm:block" aria-hidden="true" />
            <Wifi className="h-2.5 w-2.5" aria-hidden="true" />
            <Volume2 className="hidden h-2.5 w-2.5 sm:block" aria-hidden="true" />
            <BatteryFull className="h-3 w-3 text-white/65" aria-hidden="true" />
            <div className="hidden text-right leading-[1.1] sm:block">
              <div>08:23</div>
              <div className="text-[7px] text-white/45">12/02/2026</div>
            </div>
          </div>
        </div>

        {/* Subtle diagonal studio glass sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 38%, rgba(101,68,183,0.04) 100%)',
          }}
        />
      </div>
    </div>

    {/* Minimalist Brushed Aluminum Monitor Stand */}
    <div className="h-9 w-16 bg-gradient-to-b from-[#23212d] via-[#17161f] to-[#0f0e14] sm:h-11 sm:w-20" />
    <div className="h-2 w-44 rounded-full bg-gradient-to-r from-[#17161f] via-[#2d293a] to-[#17161f] shadow-[0_8px_24px_rgba(0,0,0,0.8)] sm:w-52" />
  </div>
));

DesktopMonitorVisual.displayName = 'DesktopMonitorVisual';

/**
 * Windows Command Prompt Daemon Panel (Stacked Directly Below Android in Section 2).
 */
const WindowsDaemonPanel: React.FC<{
  mobileTab: MobileNavTab;
  liveEvents: string[];
  onSelectTab: (tab: MobileNavTab, log: string) => void;
}> = React.memo(({ mobileTab, liveEvents, onSelectTab }) => (
  <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
      <span className="inline-flex items-center gap-2 text-xs font-semibold text-white/85">
        <Terminal className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
        <span>Windows PC Host Daemon</span>
      </span>
      <span className="font-mono text-[10px] text-white/45">Synced live with Android above</span>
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

      {/* Terminal Body */}
      <div
        translate="no"
        className="overflow-x-auto p-4 font-mono text-[10.5px] leading-[1.58] text-white/80 sm:p-5 sm:text-[11px]"
      >
        <div className="text-white/55">Microsoft Windows [Version 10.0.22631]</div>
        <div className="text-white/45">(c) Microsoft Corporation. All rights reserved.</div>

        <div className="mt-2.5 text-white/80">
          <span className="text-white/50">C:\Users\alex&gt;</span>cd /d &quot;C:\Users\alex\projects&quot;
        </div>
        <div className="mt-1 text-white/95">
          <span className="text-white/50">C:\Users\alex\projects&gt;</span>filum-daemon.exe
        </div>

        <div className="my-3.5">
          <FilumAsciiBanner />
        </div>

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

        <div className="mt-3.5 rounded-lg border border-white/15 bg-white/[0.02] p-3">
          <div className="-mt-5 mb-2 inline-block bg-[#0b0b0e] px-1.5 text-[10px] text-white/55">
            Filum Daemon Running
          </div>
          <div className="grid grid-cols-[92px_1fr] gap-x-3 gap-y-1 text-[10.5px] sm:grid-cols-[104px_1fr] sm:text-[11px]">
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

        <div className="mt-3 border-t border-white/[0.08] pt-2.5">
          <div className="text-[10px] text-white/45">
            Open the Filum Android app to connect. Press Ctrl+C to stop.
          </div>
          <div className="mt-1.5 space-y-1">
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

    {/* Quick Screen Switcher */}
    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-1">
      <span className="text-[11px] text-white/50">Try the paired Android screens:</span>
      <div className="flex flex-wrap items-center gap-1.5">
        {TOUR_TABS.map((t) => {
          const isActive = mobileTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id, t.log)}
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
));

WindowsDaemonPanel.displayName = 'WindowsDaemonPanel';

// Exact CSS overlay dimensions aligning our unified 525x981 hand sprites onto the 286x608 <FilumMobilePhone />
const HAND_OVERLAY_BOX: React.CSSProperties = {
  left: '-194px',
  top: '-9px',
  width: '674px',
  height: '1257px',
  maxWidth: 'none',
};

/**
 * Unified Section 1 + Section 2 Cinematic Scroll Experience:
 * 0) Windows 11 Studio Monitor + 6 Floating Feature Icon Cards (tossed in with logo intro dock)
 * 1) Forward Camera Portal Dive INTO the monitor (bezel & side cards rush past viewport edges)
 * 2) Studio Hand rises holding the LIVE interactive Filum Android phone with "Your Desk. / In Your Pocket." behind
 * 3) Articulated thumb + 4 fingers uncurl & cross-morph into a photorealistic open hand -> phone becomes non-interactive
 *    and tumbles through a long center-axis 3D gravity fall
 * 4) Phone catches cleanly upright in Section 2 dead-center ABOVE the Windows Command Prompt (filum-daemon.exe)
 */
export const HeroToConsoleStage: React.FC<HeroToConsoleStageProps> = ({
  introPhase,
  introReady,
  skipIntro = false,
}) => {
  const prefersReduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  );
  const [mobileTab, setMobileTab] = useState<MobileNavTab>('workspace');
  const [liveEvents, setLiveEvents] = useState<string[]>([
    'Connected to Android companion · WORKSTATION-01',
  ]);
  const [handPhoneInteractive, setHandPhoneInteractive] = useState(false);

  const runwayRef = useRef<HTMLDivElement>(null);
  const section2Ref = useRef<HTMLElement>(null);
  const handPhoneInteractiveRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const pushEvent = useCallback((msg: string) => {
    setLiveEvents((prev) => [msg, ...prev.filter((item) => item !== msg)].slice(0, 3));
  }, []);

  const handleSelectTab = useCallback(
    (tab: MobileNavTab, log: string) => {
      setMobileTab(tab);
      pushEvent(log);
    },
    [pushEvent]
  );

  // Part A Scroll Progress: 520vh sticky runway (Monitor Dive -> Hand Interactive -> Open Release -> Long Fall)
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const p = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    mass: 0.22,
  });

  // Part B Scroll Progress: Section 2 catch animation as the stacked card enters from below
  const { scrollYProgress: catchRaw } = useScroll({
    target: section2Ref,
    offset: ['start end', 'start 22%'],
  });

  const catchP = useSpring(catchRaw, {
    stiffness: 210,
    damping: 28,
    mass: 0.22,
  });

  // Phone is ONLY clickable during the Stage 2 "held in hand" window (0.28..0.47).
  // Once user scrolls into release & tumbling fall (> 0.47), it locks static/non-interactive until caught in Section 2!
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const canInteract = latest >= 0.28 && latest <= 0.47;
    if (canInteract !== handPhoneInteractiveRef.current) {
      handPhoneInteractiveRef.current = canInteract;
      setHandPhoneInteractive(canInteract);
    }
  });

  // --- STAGE 0 -> 1: Forward Portal Dive INTO Monitor (0.00 -> 0.24) ---
  // Aggressive 5.4x scale centered on the dark screen pushes the bezel & taskbar completely outside the viewport!
  const cueOpacity = useTransform(p, [0.0, 0.06], [1, 0]);
  const monitorScale = useTransform(p, [0.01, 0.14, 0.24], [1, 2.35, 5.4]);
  const monitorY = useTransform(p, [0.01, 0.24], [0, 70]);
  const monitorOpacity = useTransform(p, [0.0, 0.17, 0.24], [1, 1, 0]);
  // Dark screen-entry vignette intensifies right as you cross through the monitor glass
  const portalFlashOpacity = useTransform(p, [0.13, 0.19, 0.26], [0, 0.65, 0]);

  // Floating side feature cards rush radially PAST camera edges to sell 3D forward camera motion!
  const leftCardsFlyX = useTransform(p, [0.0, 0.18], [0, -420]);
  const rightCardsFlyX = useTransform(p, [0.0, 0.18], [0, 420]);
  const sideCardsScale = useTransform(p, [0.0, 0.18], [1, 1.55]);
  const sideCardsOpacity = useTransform(p, [0.0, 0.14], [1, 0]);

  // --- STAGE 2: Back-Layer "Your Desk. / In Your Pocket." (0.23 -> 0.56) ---
  const heroTextOpacity = useTransform(p, [0.23, 0.34, 0.48, 0.57], [0, 1, 1, 0]);
  const heroTextY = useTransform(p, [0.23, 0.35, 0.48, 0.58], [48, 0, 0, -68]);
  const heroTextScale = useTransform(p, [0.23, 0.35], [0.94, 1]);

  // --- STAGE 2 -> 3: HAND GROUP (Rises 1:1 with phone -> Opens fingers -> Morphs to real Open Hand -> Recedes UP!) ---
  const handGroupY = useTransform(p, [0.22, 0.33, 0.47, 0.57, 0.72], [470, 44, 44, 18, -360]);
  const handGroupScale = useTransform(p, [0.22, 0.33, 0.54, 0.72], [0.84, 0.87, 0.87, 0.76]);
  const handGroupRotate = useTransform(p, [0.22, 0.33, 0.54, 0.72], [2, 0, 0, -5]);

  // Cause -> Effect release:
  // 1) 0.46..0.515: Front gripping fingers uncurl staggered & clear completely BEFORE the phone tumbles!
  // 2) 0.48..0.53: Real photorealistic Open Hand blooms wide behind the phone
  // 3) 0.515..0.99: Phone breaks free from the open palm and executes a long 3D tumbling gravity fall!
  const gripPalmOpacity = useTransform(p, [0.22, 0.30, 0.485, 0.52], [0, 1, 1, 0]);

  // Thumb pivots smoothly at MCP joint (22.8% 46.7%)
  const thumbRotate = useTransform(p, [0.46, 0.51], [0, -10]);
  const thumbX = useTransform(p, [0.46, 0.51], [0, -5]);
  const thumbOpacity = useTransform(p, [0.22, 0.30, 0.48, 0.51], [0, 1, 1, 0]);

  // 4 Right Fingers uncurl in a crisp cascade (Index -> Middle -> Ring -> Pinky) & clear by 0.515
  const f1Rotate = useTransform(p, [0.46, 0.50], [0, 10]);
  const f1X = useTransform(p, [0.46, 0.50], [0, 7]);
  const f1Opacity = useTransform(p, [0.22, 0.30, 0.475, 0.50], [0, 1, 1, 0]);

  const f2Rotate = useTransform(p, [0.465, 0.505], [0, 9]);
  const f2X = useTransform(p, [0.465, 0.505], [0, 7]);
  const f2Opacity = useTransform(p, [0.22, 0.30, 0.48, 0.505], [0, 1, 1, 0]);

  const f3Rotate = useTransform(p, [0.47, 0.51], [0, 8]);
  const f3X = useTransform(p, [0.47, 0.51], [0, 6]);
  const f3Opacity = useTransform(p, [0.22, 0.30, 0.485, 0.51], [0, 1, 1, 0]);

  const f4Rotate = useTransform(p, [0.475, 0.515], [0, 7]);
  const f4X = useTransform(p, [0.475, 0.515], [0, 5]);
  const f4Opacity = useTransform(p, [0.22, 0.30, 0.49, 0.515], [0, 1, 1, 0]);

  // Real Photorealistic Open Hand blooms wide behind the phone (0.48 -> 0.53), then recedes upward (0.60 -> 0.72)
  const openHandOpacity = useTransform(p, [0.475, 0.52, 0.62, 0.73], [0, 1, 0.94, 0]);
  const openHandScaleX = useTransform(p, [0.475, 0.55], [0.89, 1.03]);
  const openHandScaleY = useTransform(p, [0.475, 0.55], [0.95, 1.01]);

  // --- STAGE 2 -> 3: SINGLE FALLING PHONE (Locked with hand 0.22..0.51 -> Long 3D Tumbling Gravity Fall 0.515..0.99) ---
  const fallPhoneOpacity = useTransform(p, [0.22, 0.30, 0.95, 0.995], [0, 1, 1, 0]);
  // Natural lateral air-sway centered on x = 0 (starts right after fingers clear at 0.515!)
  const fallPhoneX = useTransform(p, [0.515, 0.61, 0.73, 0.85, 0.96], [0, -24, 28, -14, 0]);
  // Held (+44px) -> slips downward (+108px) -> camera chases mid-fall (-18px -> +42px) -> accelerates down out of frame (+580px)
  const fallPhoneY = useTransform(
    p,
    [0.22, 0.33, 0.51, 0.60, 0.71, 0.84, 0.99],
    [470, 44, 44, 112, -18, 42, 580]
  );
  // Realistic 3D tumble (tilting & spinning left/right as it drops — never robotic straight down!)
  const fallPhoneRotateZ = useTransform(
    p,
    [0.22, 0.33, 0.51, 0.60, 0.72, 0.84, 0.96],
    [2, 0, 0, -12, 15, -10, -7]
  );
  const fallPhoneRotateY = useTransform(p, [0.515, 0.62, 0.75, 0.88, 0.98], [0, 20, -18, 12, 8]);
  const fallPhoneRotateX = useTransform(p, [0.515, 0.64, 0.79, 0.96], [0, 11, -7, 4]);
  const fallPhoneScale = useTransform(p, [0.22, 0.33, 0.51, 0.70, 0.88, 0.98], [0.84, 0.87, 0.87, 0.80, 0.86, 0.92]);

  // Subtle upward violet airflow streaks during deep free-fall (0.55 -> 0.92) to amplify falling speed!
  const airflowOpacity = useTransform(p, [0.54, 0.64, 0.86, 0.95], [0, 0.55, 0.55, 0]);
  const airflowY = useTransform(p, [0.54, 0.95], [220, -340]);

  // --- STAGE 4: SECTION 2 CATCH PHYSICS (Phone continues fall from above & cushions upright above CMD!) ---
  const catchPhoneOpacity = useTransform(catchP, [0.02, 0.16, 1], [0, 1, 1]);
  const catchPhoneY = useTransform(catchP, [0.0, 0.72, 0.88, 1], [-170, 10, -4, 0]);
  const catchPhoneRotateZ = useTransform(catchP, [0.0, 0.68, 0.88, 1], [-8, 2.5, -0.6, 0]);
  const catchPhoneRotateY = useTransform(catchP, [0.0, 0.78, 1], [10, 0, 0]);

  // Toss-in triggers synchronously with the logo rising into sticky navbar (`dock` or `ready`)
  const tossActive = skipIntro || introPhase === 'dock' || introPhase === 'ready';
  const heroReady = skipIntro || introReady;

  // --- Clean Mobile / Reduced-Motion Streamlined Layout (< 1024px) ---
  if (!isDesktop || prefersReduced) {
    return (
      <div id="top" className="relative z-10">
        {/* Section 1: Mobile Hero — Tagline + Windows 11 Monitor */}
        <section className="mx-auto flex max-w-5xl flex-col items-center px-6 pt-10 pb-14 text-center">
          <SweepReveal active={heroReady} direction="center" delay={skipIntro ? 0 : 0.05} duration={0.7}>
            <SectionEyebrow label="Local-First AI Console" tag="Windows + Android" />
          </SweepReveal>

          <div className="relative mt-8 flex w-full flex-col items-center">
            <h1 className="relative z-10 text-4xl font-semibold tracking-tight leading-[0.98] text-white sm:text-6xl">
              <SweepReveal active={heroReady} direction="left" delay={skipIntro ? 0 : 0.14} duration={0.8}>
                Your Desk.
              </SweepReveal>
              <SweepReveal active={heroReady} direction="left" delay={skipIntro ? 0 : 0.28} duration={0.86}>
                In Your Pocket.
              </SweepReveal>
            </h1>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
              Runs locally on Windows · Android. Keep every repository, secret, and terminal session on your own disk.
            </p>

            <div className="mt-8 w-full max-w-[540px]">
              <DesktopMonitorVisual />
            </div>
          </div>
        </section>

        {/* Section 2: Stacked Vertical Card (Android Companion Top + Windows CMD Below) */}
        <section id="console" className="mx-auto max-w-4xl px-6 py-10">
          <div className="liquid-glass rounded-[28px] p-5 sm:p-7">
            <div className="flex flex-col items-center">
              <div className="mb-3 flex w-[286px] items-center justify-between px-1">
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

              {/* Subtle vertical violet link down into Windows Daemon */}
              <div className="my-6 flex flex-col items-center gap-1.5" aria-hidden="true">
                <div className="h-7 w-px bg-gradient-to-b from-[#c4b1f8]/65 to-[#6544b7]/20" />
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-[#d5c6ff]">
                  Paired locally · WORKSTATION-01
                </span>
                <div className="h-7 w-px bg-gradient-to-b from-[#6544b7]/20 to-white/15" />
              </div>

              <WindowsDaemonPanel
                mobileTab={mobileTab}
                liveEvents={liveEvents}
                onSelectTab={handleSelectTab}
              />
            </div>
          </div>
        </section>
      </div>
    );
  }

  // --- Full Desktop Cinematic Flow (Part A: 520vh Sticky Runway -> Part B: Stacked Section 2 Catch) ---
  return (
    <div id="top" className="relative z-10">
      {/* PART A: 520vh Sticky Runway (Win11 Monitor Dive -> Hand Interactive Demo -> Open Release -> Long 3D Fall) */}
      <div ref={runwayRef} className="relative h-[520vh]">
        <div className="sticky top-[72px] flex h-[calc(100vh-72px)] w-full items-center justify-center overflow-hidden">
          {/* LAYER 0: 6 Floating Rounded-Square Feature Cards (3 Left, 3 Right) — tossed in with logo dock! */}
          <div className="pointer-events-none absolute inset-0 z-[12]" aria-hidden="true">
            {FLANK_CARDS.map((card) => {
              const Icon = card.Icon;
              const isLeft = card.side === 'left';
              return (
                <m.div
                  key={card.id}
                  style={{
                    x: isLeft ? leftCardsFlyX : rightCardsFlyX,
                    scale: sideCardsScale,
                    opacity: sideCardsOpacity,
                  }}
                  className={`absolute ${card.posClass} will-change-transform`}
                >
                  <m.div
                    initial={
                      skipIntro
                        ? { opacity: 1, x: 0, y: 0, rotate: card.restRotate, scale: 1 }
                        : {
                            opacity: 0,
                            x: card.tossX,
                            y: card.tossY,
                            rotate: card.tossRotate,
                            scale: 0.68,
                          }
                    }
                    animate={
                      tossActive
                        ? { opacity: 1, x: 0, y: 0, rotate: card.restRotate, scale: 1 }
                        : {
                            opacity: 0,
                            x: card.tossX,
                            y: card.tossY,
                            rotate: card.tossRotate,
                            scale: 0.68,
                          }
                    }
                    transition={
                      skipIntro
                        ? { duration: 0 }
                        : {
                            type: 'spring',
                            stiffness: 155,
                            damping: 17,
                            mass: 0.9,
                            delay: card.tossDelay,
                          }
                    }
                  >
                    <div
                      className="hero-card-float liquid-glass flex h-[72px] w-[72px] flex-col items-center justify-center gap-1 rounded-[22px] xl:h-[82px] xl:w-[82px]"
                      style={
                        {
                          '--float-duration': card.floatDuration,
                          '--float-delay': card.floatDelay,
                        } as React.CSSProperties
                      }
                    >
                      <Icon className="h-6 w-6 text-[#d5c6ff] xl:h-7 xl:w-7" />
                      <span className="font-mono text-[8.5px] font-medium tracking-wider text-white/55 uppercase">
                        {card.label}
                      </span>
                    </div>
                  </m.div>
                </m.div>
              );
            })}
          </div>

          {/* LAYER 1 (Stage 0-1): Windows 11 Studio Monitor — Portal Dive INTO the Display */}
          <m.div
            initial={skipIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={skipIntro ? { duration: 0 } : { duration: 0.85, delay: 0.08, ease: EASE_CINEMATIC }}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6"
          >
            <m.div style={{ opacity: cueOpacity }} className="mb-5">
              <SectionEyebrow label="Local-First AI Console" tag="Windows + Android" />
            </m.div>

            <m.div
              style={{
                scale: monitorScale,
                y: monitorY,
                opacity: monitorOpacity,
                transformOrigin: '50% 42%',
              }}
              className="w-full max-w-[min(740px,82vh)] will-change-transform"
            >
              <DesktopMonitorVisual />
            </m.div>

            <m.div
              style={{ opacity: cueOpacity }}
              className="mt-6 flex flex-col items-center gap-1.5 text-white/45"
            >
              <span className="font-mono text-[11px] tracking-wider uppercase">Scroll to step inside</span>
              <ChevronDown className="h-4 w-4 animate-bounce text-[#c4b1f8]" aria-hidden="true" />
            </m.div>
          </m.div>

          {/* Subtle screen-portal depth vignette right as camera passes through the monitor glass */}
          <m.div
            aria-hidden="true"
            style={{
              opacity: portalFlashOpacity,
              background:
                'radial-gradient(circle at 50% 48%, rgba(101, 68, 183, 0.08) 0%, rgba(15, 15, 15, 0.92) 72%)',
            }}
            className="pointer-events-none absolute inset-0 z-[13]"
          />

          {/* LAYER 2 (Stage 2): Giant "Your Desk. / In Your Pocket." BEHIND the Hand & Interactive Phone */}
          <m.div
            style={{
              opacity: heroTextOpacity,
              y: heroTextY,
              scale: heroTextScale,
            }}
            className="pointer-events-none absolute inset-0 z-[14] flex flex-col items-center justify-start px-8 pt-[5vh] text-center will-change-transform"
          >
            <h1 className="select-none text-6xl font-semibold tracking-[-0.04em] leading-[0.94] text-white lg:text-[6rem] xl:text-[7.8rem]">
              <span className="block text-white/95">Your Desk.</span>
              <span className="mt-2 block text-white/85">In Your Pocket.</span>
            </h1>

            {/* Cleanly inset bottom cues — never clipped on 1280px+ screens */}
            <div className="mt-auto mb-9 flex w-full max-w-5xl items-center justify-between px-4 font-mono text-[10.5px] tracking-wider text-white/50 uppercase">
              <span>Interactive preview · tap inside the phone</span>
              <span>Scroll to drop into console ↓</span>
            </div>
          </m.div>

          {/* Upward vertical airflow streaks during long Stage 3 gravity fall (sells real downward velocity) */}
          <m.div
            aria-hidden="true"
            style={{ opacity: airflowOpacity, y: airflowY }}
            className="pointer-events-none absolute inset-0 z-[15] mx-auto max-w-3xl will-change-transform"
          >
            <div className="absolute top-[12%] left-[14%] h-40 w-px bg-gradient-to-b from-transparent via-[#c4b1f8]/35 to-transparent" />
            <div className="absolute top-[34%] left-[24%] h-56 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
            <div className="absolute top-[20%] right-[16%] h-48 w-px bg-gradient-to-b from-transparent via-[#c4b1f8]/35 to-transparent" />
            <div className="absolute top-[48%] right-[26%] h-60 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
            <div className="absolute top-[64%] left-[18%] h-44 w-px bg-gradient-to-b from-transparent via-[#9b7ce8]/30 to-transparent" />
            <div className="absolute top-[70%] right-[19%] h-44 w-px bg-gradient-to-b from-transparent via-[#9b7ce8]/30 to-transparent" />
          </m.div>

          {/*
            LAYER 4A (z-[18]): BACK HAND LAYER (Gripping Palm -> Photorealistic Open Hand)
            Moves 1:1 with phone while held, then stays & blooms WIDE OPEN while phone tumbles downward!
          */}
          <m.div
            aria-hidden="true"
            style={{
              y: handGroupY,
              scale: handGroupScale,
              rotate: handGroupRotate,
            }}
            className="pointer-events-none absolute z-[18] h-[608px] w-[286px] will-change-transform"
          >
            <m.img
              src="/hand-palm.webp"
              alt=""
              width={525}
              height={981}
              decoding="async"
              draggable={false}
              style={{ ...HAND_OVERLAY_BOX, opacity: gripPalmOpacity }}
              className="pointer-events-none absolute select-none will-change-transform"
            />
            <m.img
              src="/hand-open.webp"
              alt=""
              width={525}
              height={981}
              decoding="async"
              draggable={false}
              style={{
                ...HAND_OVERLAY_BOX,
                opacity: openHandOpacity,
                scaleX: openHandScaleX,
                scaleY: openHandScaleY,
                transformOrigin: '46% 62%',
              }}
              className="pointer-events-none absolute select-none will-change-transform"
            />
          </m.div>

          {/*
            LAYER 4B (z-20): LIVE INTERACTIVE PHONE (Held in Hand) -> NON-INTERACTIVE 3D TUMBLING GRAVITY FALL!
            Isolated perspective wrapper keeps 3D rotateY/rotateX strictly in front of z-[18] open hand (zero Z-clipping).
          */}
          <div
            style={{ perspective: '1200px' }}
            className={`relative z-20 ${
              handPhoneInteractive ? 'pointer-events-auto' : 'pointer-events-none select-none'
            }`}
          >
            <m.div
              style={{
                opacity: fallPhoneOpacity,
                x: fallPhoneX,
                y: fallPhoneY,
                rotateZ: fallPhoneRotateZ,
                rotateY: fallPhoneRotateY,
                rotateX: fallPhoneRotateX,
                scale: fallPhoneScale,
              }}
              className="will-change-transform"
            >
              <FilumMobilePhone
                activeTab={mobileTab}
                onTabChange={setMobileTab}
                onEvent={pushEvent}
              />
            </m.div>
          </div>

          {/*
            LAYER 4C (z-[25]): ARTICULATED FRONT FINGERS + THUMB (strictly pointer-events-none)
            Uncurl staggered (Index -> Middle -> Ring -> Pinky + Thumb) before Open Hand blooms behind phone!
          */}
          <m.div
            aria-hidden="true"
            style={{
              y: handGroupY,
              scale: handGroupScale,
              rotate: handGroupRotate,
            }}
            className="pointer-events-none absolute z-[25] h-[608px] w-[286px] will-change-transform"
          >
            <m.img
              src="/hand-thumb.webp"
              alt=""
              width={525}
              height={981}
              decoding="async"
              draggable={false}
              style={{
                ...HAND_OVERLAY_BOX,
                opacity: thumbOpacity,
                rotate: thumbRotate,
                x: thumbX,
                transformOrigin: '22.8% 46.7%',
              }}
              className="pointer-events-none absolute select-none will-change-transform"
            />
            <m.img
              src="/hand-finger-1.webp"
              alt=""
              width={525}
              height={981}
              decoding="async"
              draggable={false}
              style={{
                ...HAND_OVERLAY_BOX,
                opacity: f1Opacity,
                rotate: f1Rotate,
                x: f1X,
                transformOrigin: '70.7% 22.5%',
              }}
              className="pointer-events-none absolute select-none will-change-transform"
            />
            <m.img
              src="/hand-finger-2.webp"
              alt=""
              width={525}
              height={981}
              decoding="async"
              draggable={false}
              style={{
                ...HAND_OVERLAY_BOX,
                opacity: f2Opacity,
                rotate: f2Rotate,
                x: f2X,
                transformOrigin: '70.7% 30.0%',
              }}
              className="pointer-events-none absolute select-none will-change-transform"
            />
            <m.img
              src="/hand-finger-3.webp"
              alt=""
              width={525}
              height={981}
              decoding="async"
              draggable={false}
              style={{
                ...HAND_OVERLAY_BOX,
                opacity: f3Opacity,
                rotate: f3Rotate,
                x: f3X,
                transformOrigin: '70.7% 38.5%',
              }}
              className="pointer-events-none absolute select-none will-change-transform"
            />
            <m.img
              src="/hand-finger-4.webp"
              alt=""
              width={525}
              height={981}
              decoding="async"
              draggable={false}
              style={{
                ...HAND_OVERLAY_BOX,
                opacity: f4Opacity,
                rotate: f4Rotate,
                x: f4X,
                transformOrigin: '70.7% 47.9%',
              }}
              className="pointer-events-none absolute select-none will-change-transform"
            />
          </m.div>
        </div>
      </div>

      {/*
        PART B (Section 2): CENTERED VERTICAL STACK — Falling Android Phone Catches Upright on TOP,
        Windows PC Host Daemon (filum-daemon.exe) Sits Directly BELOW It (Zero Height Clipping!)
      */}
      <section
        id="console"
        ref={section2Ref}
        className="relative z-20 mx-auto max-w-5xl px-6 pt-10 pb-24"
      >
        <div className="liquid-glass rounded-[32px] p-6 lg:p-10">
          <div className="flex flex-col items-center" style={{ perspective: '1200px' }}>
            {/* Top Center: Android Companion Label + Caught Live Interactive Phone */}
            <div className="mb-3 flex w-[286px] items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85">
                <Smartphone className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
                <span>Android Companion</span>
              </span>
              <span className="font-mono text-[10px] text-white/45">Interactive · 6.67&quot;</span>
            </div>

            <m.div
              style={{
                opacity: catchPhoneOpacity,
                y: catchPhoneY,
                rotateZ: catchPhoneRotateZ,
                rotateY: catchPhoneRotateY,
                transformStyle: 'preserve-3d',
              }}
              className="will-change-transform"
            >
              <FilumMobilePhone
                activeTab={mobileTab}
                onTabChange={setMobileTab}
                onEvent={pushEvent}
              />
            </m.div>

            {/* Vertical Violet Pairing Filament Connecting Android (Top) -> Windows CMD (Bottom) */}
            <div className="my-7 flex flex-col items-center gap-2" aria-hidden="true">
              <div className="h-8 w-px bg-gradient-to-b from-[#c4b1f8]/70 to-[#6544b7]/25" />
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 font-mono text-[10.5px] text-[#d5c6ff]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#9b7ce8]" />
                Live local link · WORKSTATION-01
              </span>
              <div className="h-8 w-px bg-gradient-to-b from-[#6544b7]/25 to-white/15" />
            </div>

            {/* Bottom Center: Full-Width Windows PC Host Daemon (filum-daemon.exe) */}
            <WindowsDaemonPanel
              mobileTab={mobileTab}
              liveEvents={liveEvents}
              onSelectTab={handleSelectTab}
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default HeroToConsoleStage;
