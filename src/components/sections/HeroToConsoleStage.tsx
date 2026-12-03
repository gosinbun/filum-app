import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  m,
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
import type { StageMetrics } from '../ui/FilumPhone3DCanvas';
import { IntroPhase } from '../ui/Primitives';
import { EASE_CINEMATIC } from '../ui/MotionPrimitives';

const loadPhone3DCanvas = () => import('../ui/FilumPhone3DCanvas');
const FilumPhone3DCanvas = lazy(loadPhone3DCanvas);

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
    className={
      compact ? 'h-5 w-auto max-w-full sm:h-7 md:h-8 xl:h-9' : 'h-10 w-auto max-w-full sm:h-12 xl:h-14'
    }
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
 * 6 floating rounded-square Filum feature cards framing the Hero monitor across ALL screens:
 * - Laptops & Desktops (>=640px, 11" to 4K): 3 left, 3 right flanking the Windows 11 monitor
 * - Phones (<640px): 3 above + 3 below the centered monitor so zero animations are ever removed!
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
    posClass: 'left-[7%] top-[9%] sm:left-[3%] sm:top-[15%] lg:left-[5%] xl:left-[9%]',
    restRotate: -8,
    tossX: -240,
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
    posClass: 'left-[41%] top-[5%] sm:left-[2%] sm:top-[44%] lg:left-[3%] xl:left-[5%]',
    restRotate: 5,
    tossX: -260,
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
    posClass: 'left-[7%] bottom-[13%] sm:bottom-auto sm:left-[4%] sm:top-[72%] lg:left-[6.5%] xl:left-[10.5%]',
    restRotate: -5,
    tossX: -220,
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
    posClass: 'right-[7%] top-[9%] sm:right-[3%] sm:top-[14%] lg:right-[5%] xl:right-[9%]',
    restRotate: 7,
    tossX: 240,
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
    posClass: 'right-[41%] bottom-[9%] sm:bottom-auto sm:right-[2%] sm:top-[44%] lg:right-[3%] xl:right-[5%]',
    restRotate: -6,
    tossX: 260,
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
    posClass: 'right-[7%] bottom-[13%] sm:bottom-auto sm:right-[4%] sm:top-[72%] lg:right-[6.5%] xl:right-[10.5%]',
    restRotate: 6,
    tossX: 220,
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
        <div className="relative flex min-h-0 flex-1 items-center justify-center p-1.5 sm:p-2.5 xl:p-4">
          <div className="max-h-full w-full max-w-[94%] overflow-hidden rounded-[8px] border border-white/15 bg-[#0c0c10]/95 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.95)] sm:max-w-[92%] sm:rounded-[10px]">
            {/* Windows 11 Terminal Title Bar */}
            <div className="flex h-5 items-center justify-between border-b border-white/[0.08] bg-[#1a1a21] px-1.5 text-[7.5px] text-white/75 sm:h-6 sm:px-2 sm:text-[8.5px] xl:h-7 xl:text-[9.5px]">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <div className="flex items-center gap-1 rounded-t-md bg-[#0c0c10] px-1.5 py-0.5 font-medium text-white/90 sm:gap-1.5 sm:px-2 xl:px-2.5 xl:py-1">
                  <span className="rounded-[2px] border border-white/25 px-0.5 font-mono text-[6px] text-white/75 sm:px-1 sm:text-[7px]">
                    &gt;_
                  </span>
                  <span translate="no" className="font-mono text-[7px] sm:text-[8px] xl:text-[9.5px]">
                    Filum Daemon - status
                  </span>
                  <X className="ml-0.5 h-2 w-2 text-white/40 sm:ml-1 sm:h-2.5 sm:w-2.5" aria-hidden="true" />
                </div>
                <Plus className="h-2 w-2 text-white/45 sm:h-2.5 sm:w-2.5" aria-hidden="true" />
                <ChevronDown className="h-2 w-2 text-white/35 sm:h-2.5 sm:w-2.5" aria-hidden="true" />
              </div>

              <div className="flex items-center gap-1.5 pr-1 text-white/45 sm:gap-2.5" aria-hidden="true">
                <Minus className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                <Square className="h-1.5 w-1.5 sm:h-2 sm:w-2" />
                <X className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
              </div>
            </div>

            {/* Filum PC Host Status Body (100% Sanitized Placeholders) */}
            <div
              translate="no"
              className="p-2 text-left font-mono text-[6.5px] leading-[1.35] text-white/80 sm:p-2.5 sm:text-[7.5px] sm:leading-[1.4] xl:p-4 xl:text-[9.5px] xl:leading-[1.48]"
            >
              <div className="mb-1 sm:mb-1.5 xl:mb-2.5">
                <FilumAsciiBanner compact />
              </div>

              <div className="mb-1 text-[7px] sm:mb-1.5 sm:text-[8px] xl:mb-2 xl:text-[10px]">
                <span className="text-[#9b7ce8]">◆</span>{' '}
                <strong className="font-semibold text-white">Filum</strong>{' '}
                <span className="text-white/55">— PC Host Status · v1.0.0</span>
              </div>

              <div className="rounded-md border border-white/15 bg-white/[0.02] px-2 py-1 sm:px-2.5 sm:py-1.5 xl:py-2">
                <div className="-mt-2.5 mb-0.5 inline-block bg-[#0c0c10] px-1 text-[6px] text-white/50 sm:-mt-3 sm:text-[7px] xl:-mt-4 xl:mb-1 xl:px-1.5 xl:text-[8.5px]">
                  Host Configuration
                </div>
                <div className="grid grid-cols-[52px_1fr] gap-x-1.5 gap-y-0.5 text-[6px] sm:grid-cols-[66px_1fr] sm:gap-x-2 sm:text-[7px] xl:grid-cols-[84px_1fr] xl:text-[9px]">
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

              <div className="mt-1.5 flex items-center gap-1 text-[6.5px] text-white/65 sm:mt-2 sm:text-[7.5px] xl:mt-2.5 xl:text-[9.5px]">
                <span>Press any key to continue . . .</span>
                <span className="inline-block h-2.5 w-[1.5px] bg-white/75 xl:h-3" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        {/* Authentic Windows 11 Bottom Taskbar (ONLY Windows, File Explorer, VS Code, Chrome) */}
        <div className="relative z-10 grid h-6 shrink-0 grid-cols-3 items-center border-t border-white/[0.08] bg-[#121218]/92 px-2.5 text-[8px] text-white/70 sm:h-7 xl:h-8 xl:px-3 xl:text-[8.5px]">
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
  const [mobileTab, setMobileTab] = useState<MobileNavTab>('workspace');
  const [liveEvents, setLiveEvents] = useState<string[]>([
    'Connected to Android companion · WORKSTATION-01',
  ]);

  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const section2Ref = useRef<HTMLElement>(null);
  const section2PhoneRef = useRef<HTMLDivElement>(null);

  const [metrics, setMetrics] = useState<StageMetrics>({
    heldScale: 0.78,
    heldYPx: 48,
    landingScale: 0.9,
    landingY: 0.18,
    swayFactor: 1,
  });
  const [metricsKey, setMetricsKey] = useState(0);
  const metricsRef = useRef<StageMetrics>(metrics);

  /**
   * Compute unified viewport-proportional metrics so 390px phones, 11-inch laptops (1024x600),
   * 14-inch laptops (1280x720 / 1366x768), and 1440px-4K desktops share the EXACT SAME
   * composition, hand-to-phone alignment, and 0.00px Section 2 landing precision!
   */
  const measureStage = useCallback(() => {
    const stage = stageRef.current;
    const sec2 = section2Ref.current;
    const slot = section2PhoneRef.current;
    if (!stage || !sec2 || !slot) return;

    const stageW = stage.offsetWidth;
    const stageH = stage.offsetHeight;

    // Master reference frame: 1440x828 stage (user's preferred 90% look)
    const heightRatio = stageH / 828;
    const widthRatio = stageW / 540; // protects full open-hand wingspan on narrow phones
    const ratio = Math.min(1.06, Math.max(0.48, Math.min(heightRatio, widthRatio)));

    const heldScale = Number((0.78 * ratio).toFixed(3));
    const heldYPx = Math.round(48 * ratio);

    // Section 2 landed phone fits comfortably inside stageH & stageW with header + breathing room
    const maxLandH = (stageH - 140) / 608;
    const maxLandW = (stageW - 48) / 286;
    const landingScale = Number(Math.min(0.9, Math.max(0.62, Math.min(maxLandH, maxLandW))).toFixed(3));
    const swayFactor = Number(Math.min(1.0, Math.max(0.32, stageW / 900)).toFixed(3));

    // Exact untransformed vertical center of `slot` relative to `sec2` top
    let slotTop = 0;
    let curr: HTMLElement | null = slot;
    let reached = false;
    while (curr && curr !== sec2) {
      slotTop += curr.offsetTop;
      const next = curr.offsetParent as HTMLElement | null;
      if (next === sec2) {
        reached = true;
        break;
      }
      curr = next;
    }
    if (!reached) {
      slotTop = slot.getBoundingClientRect().top - sec2.getBoundingClientRect().top;
    }

    // Use target scaled height directly so landingY converges in 1 pass without layout bounce
    const slotCenterFromSec2Top = slotTop + (608 * landingScale) / 2;
    const offsetFromStageCenterPx = slotCenterFromSec2Top - stageH / 2;
    const landingY = Number((-offsetFromStageCenterPx / 100).toFixed(4));

    const prev = metricsRef.current;
    const changed =
      Math.abs(prev.heldScale - heldScale) > 0.004 ||
      Math.abs(prev.heldYPx - heldYPx) > 1 ||
      Math.abs(prev.landingScale - landingScale) > 0.004 ||
      Math.abs(prev.landingY - landingY) > 0.005 ||
      Math.abs(prev.swayFactor - swayFactor) > 0.01;

    if (changed) {
      const next: StageMetrics = { heldScale, heldYPx, landingScale, landingY, swayFactor };
      metricsRef.current = next;
      setMetrics(next);
      setMetricsKey((k) => k + 1);
    }
  }, []);

  useLayoutEffect(() => {
    measureStage();
    const ro = new ResizeObserver(() => measureStage());
    if (stageRef.current) ro.observe(stageRef.current);
    if (section2Ref.current) ro.observe(section2Ref.current);
    if (section2PhoneRef.current) ro.observe(section2PhoneRef.current);
    window.addEventListener('resize', measureStage, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureStage);
    };
  }, [measureStage]);

  // Warm-preload the lazy Three.js Google Pixel 10 Pro Moonstone chunk right after initial paint
  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadPhone3DCanvas();
    }, 120);
    return () => window.clearTimeout(id);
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

  // Unified 500vh sticky runway: p=0 at scrollY=0, p=1 EXACTLY when Section 2's top sits flush at 72px!
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start 72px', 'end end'],
  });

  const p = useSpring(scrollYProgress, {
    stiffness: 185,
    damping: 26,
    mass: 0.28,
  });

  // --- ACT 1: Forward Portal Dive INTO Windows 11 Monitor (0.00 -> 0.19) ---
  const cueOpacity = useTransform(p, [0.0, 0.05], [1, 0]);
  const monitorScale = useTransform(p, [0.008, 0.11, 0.19], [1, 2.35, 5.4]);
  const monitorY = useTransform(p, [0.008, 0.19], [0, 72]);
  const monitorOpacity = useTransform(p, [0.0, 0.14, 0.19], [1, 1, 0]);
  const portalFlashOpacity = useTransform(p, [0.1, 0.155, 0.21], [0, 0.65, 0]);

  // 6 floating feature cards rush radially PAST camera edges to sell forward 3D motion
  const leftCardsFlyX = useTransform(p, [0.0, 0.15], [0, -440]);
  const rightCardsFlyX = useTransform(p, [0.0, 0.15], [0, 440]);
  const sideCardsScale = useTransform(p, [0.0, 0.15], [1, 1.58]);
  const sideCardsOpacity = useTransform(p, [0.0, 0.11], [1, 0]);

  // --- ACT 2 -> 3: Back-Layer "Your Desk. / In Your Pocket." behind hand & 3D Pixel 10 Pro Moonstone ---
  const heroTextOpacity = useTransform(p, [0.19, 0.31, 0.44, 0.53], [0, 1, 1, 0]);
  const heroTextY = useTransform(p, [0.19, 0.32, 0.44, 0.54], [52, 0, 0, -72]);
  const heroTextScale = useTransform(p, [0.19, 0.32], [0.93, 1]);

  // --- ACT 2 -> 4: ORGANIC HAND ARC scaled proportionally to EVERY screen's `metrics` ---
  const ratio = metrics.heldScale / 0.78;
  const handGroupX = useTransform(
    p,
    [0.165, 0.23, 0.285, 0.45, 0.55, 0.68],
    [-86 * ratio, -22 * ratio, 0, 0, -13 * ratio, -48 * ratio]
  );
  const handGroupY = useTransform(
    p,
    [0.165, 0.23, 0.285, 0.45, 0.55, 0.68],
    [490 * ratio, 120 * ratio, metrics.heldYPx, metrics.heldYPx, 18 * ratio, -350 * ratio]
  );
  const handGroupScale = useTransform(
    p,
    [0.165, 0.285, 0.5, 0.68],
    [metrics.heldScale * 1.09, metrics.heldScale, metrics.heldScale, metrics.heldScale * 0.87]
  );
  const handGroupRotate = useTransform(p, [0.165, 0.24, 0.285, 0.45, 0.55, 0.68], [-19, -5, 0, 0, -4, -12]);

  // Open Hand (hand-open.webp):
  //   Life 1 (0.165..0.32): Reaches up EMPTY & wide-open to catch the emerging 3D phone -> contracts as fingers close!
  //   Life 2 (0.455..0.69): Blooms wide open again to release the phone -> recedes upward-left as phone spins in center!
  const openHandOpacity = useTransform(
    p,
    [0.165, 0.215, 0.28, 0.32, 0.455, 0.5, 0.59, 0.69],
    [0, 1, 1, 0, 0, 1, 0.94, 0]
  );
  const openHandScaleX = useTransform(p, [0.165, 0.275, 0.32, 0.455, 0.54], [1.06, 1.02, 0.88, 0.88, 1.04]);
  const openHandScaleY = useTransform(p, [0.165, 0.275, 0.32, 0.455, 0.54], [1.03, 1.01, 0.94, 0.94, 1.01]);

  // Gripping Palm (hand-palm.webp): active while gripping & holding (0.28..0.50)
  const gripPalmOpacity = useTransform(p, [0.28, 0.315, 0.46, 0.5], [0, 1, 1, 0]);

  // 5 Articulated Front Digits:
  //   GRAB CASCADE (0.28..0.335): Pinky -> Ring -> Middle -> Index + Thumb close INWARD around the 3D Pixel!
  //   RELEASE CASCADE (0.445..0.50): Index -> Middle -> Ring -> Pinky + Thumb uncurl OUTWARD & clear BEFORE 3D fall!
  const thumbRotate = useTransform(p, [0.285, 0.328, 0.45, 0.496], [-13, 0, 0, -11]);
  const thumbX = useTransform(p, [0.285, 0.328, 0.45, 0.496], [-8, 0, 0, -6]);
  const thumbOpacity = useTransform(p, [0.285, 0.318, 0.46, 0.496], [0, 1, 1, 0]);

  const f4Rotate = useTransform(p, [0.28, 0.314, 0.462, 0.5], [11, 0, 0, 8]);
  const f4X = useTransform(p, [0.28, 0.314, 0.462, 0.5], [8, 0, 0, 6]);
  const f4Opacity = useTransform(p, [0.28, 0.31, 0.47, 0.5], [0, 1, 1, 0]);

  const f3Rotate = useTransform(p, [0.288, 0.32, 0.456, 0.494], [11, 0, 0, 9]);
  const f3X = useTransform(p, [0.288, 0.32, 0.456, 0.494], [8, 0, 0, 7]);
  const f3Opacity = useTransform(p, [0.288, 0.316, 0.464, 0.494], [0, 1, 1, 0]);

  const f2Rotate = useTransform(p, [0.295, 0.326, 0.45, 0.488], [12, 0, 0, 10]);
  const f2X = useTransform(p, [0.295, 0.326, 0.45, 0.488], [9, 0, 0, 8]);
  const f2Opacity = useTransform(p, [0.295, 0.322, 0.458, 0.488], [0, 1, 1, 0]);

  const f1Rotate = useTransform(p, [0.302, 0.332, 0.445, 0.482], [13, 0, 0, 11]);
  const f1X = useTransform(p, [0.302, 0.332, 0.445, 0.482], [10, 0, 0, 8]);
  const f1Opacity = useTransform(p, [0.302, 0.328, 0.452, 0.482], [0, 1, 1, 0]);

  // Subtle upward violet airflow streaks during centered 360° 3D fall (0.52 -> 0.88)
  const airflowOpacity = useTransform(p, [0.51, 0.6, 0.82, 0.9], [0, 0.6, 0.6, 0]);
  const airflowY = useTransform(p, [0.51, 0.9], [240, -380]);

  // Exact 0.00px cross-fade handoff: Section 2's live interactive 2D Pixel 10 Pro Moonstone appears
  // ONLY at the exact moment the centered 3D Pixel arrives on top of its pad (0.976 -> 0.994)!
  const section2PhoneOpacity = useTransform(p, [0.976, 0.994], [0, 1]);

  // Toss-in triggers synchronously with the logo rising into sticky navbar (`dock` or `ready`)
  const tossActive = skipIntro || introPhase === 'dock' || introPhase === 'ready';
  const heroReady = skipIntro || introReady;

  const landedBoxW = Math.round(286 * metrics.landingScale);
  const landedBoxH = Math.round(608 * metrics.landingScale);

  // --- UNIFIED FULL CINEMATIC FLOW ACROSS ALL DEVICES (360px Mobile -> 11" Laptop -> 14" Laptop -> 4K Desktop) ---
  return (
    <div id="top" className="relative z-10">
      {/*
        PART A: 500vh Sticky Runway (pointer-events-none across entire overlay so clicks pass cleanly to Section 2 below!)
        Monitor Dive -> Open Hand Reaches Up & Grabs -> Holds -> Releases -> Stay-Centered 360° Fall Straight Onto Section 2!
      */}
      <div ref={runwayRef} className="pointer-events-none relative z-20 h-[500vh]">
        <div
          ref={stageRef}
          className="sticky top-[72px] flex h-[calc(100vh-72px)] w-full items-center justify-center overflow-hidden"
        >
          {/* LAYER 0: 6 Floating Rounded-Square Feature Cards — tossed in with logo dock on EVERY screen size! */}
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
                      className="hero-card-float liquid-glass flex flex-col items-center justify-center gap-0.5 rounded-[16px] sm:gap-1 sm:rounded-[20px]"
                      style={
                        {
                          width: 'clamp(52px, min(5.4vw, 9.4vh), 78px)',
                          height: 'clamp(52px, min(5.4vw, 9.4vh), 78px)',
                          '--float-duration': card.floatDuration,
                          '--float-delay': card.floatDelay,
                        } as React.CSSProperties
                      }
                    >
                      <Icon className="h-[18px] w-[18px] text-[#d5c6ff] sm:h-[22px] sm:w-[22px] xl:h-7 xl:w-7" />
                      <span className="font-mono text-[7px] font-medium tracking-wider text-white/55 uppercase sm:text-[8.5px]">
                        {card.label}
                      </span>
                    </div>
                  </m.div>
                </m.div>
              );
            })}
          </div>

          {/* LAYER 1 (Stage 0-1): Clean Windows 11 Studio Monitor — Portal Dive INTO the Display */}
          <m.div
            initial={skipIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={skipIntro ? { duration: 0 } : { duration: 0.85, delay: 0.08, ease: EASE_CINEMATIC }}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 sm:px-6"
          >
            <m.div
              style={{
                scale: monitorScale,
                y: monitorY,
                opacity: monitorOpacity,
                transformOrigin: '50% 42%',
              }}
              className="w-full max-w-[min(92vw,420px)] sm:max-w-[min(680px,74vh,64vw)] will-change-transform"
            >
              <DesktopMonitorVisual />
            </m.div>

            <m.div
              style={{ opacity: cueOpacity }}
              className="mt-4 flex flex-col items-center gap-1 text-white/45 sm:mt-6 sm:gap-1.5"
            >
              <span className="font-mono text-[10px] tracking-wider uppercase sm:text-[11px]">
                Scroll to step inside
              </span>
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

          {/* LAYER 2 (Act 2-3): Viewport-Fluid "Your Desk. / In Your Pocket." BEHIND the Hand & 3D Phone */}
          <m.div
            style={{
              opacity: heroTextOpacity,
              y: heroTextY,
              scale: heroTextScale,
              paddingTop: 'clamp(18px, 5vh, 48px)',
            }}
            className="pointer-events-none absolute inset-0 z-[14] flex flex-col items-center justify-start px-4 text-center sm:px-8 will-change-transform"
          >
            <h1
              style={{ fontSize: 'clamp(2.55rem, min(11.2vw, 13.8vh), 7.8rem)' }}
              className="select-none font-semibold tracking-[-0.04em] leading-[0.94] text-white"
            >
              <span className="block text-white/95">Your Desk.</span>
              <span className="mt-1.5 block text-white/85 sm:mt-2">In Your Pocket.</span>
            </h1>

            {/* Clean unobstructed cue directly under headline on narrow portrait phones */}
            <p className="mt-3 font-mono text-[9.5px] tracking-wider text-white/50 uppercase sm:hidden">
              Scroll to drop into console ↓
            </p>

            {/* Cleanly flanked bottom cues on laptops & desktops (>=640px) */}
            <div className="mt-auto mb-9 hidden w-full max-w-5xl items-center justify-between px-4 font-mono text-[10.5px] tracking-wider text-white/50 uppercase sm:flex">
              <span>Google Pixel 10 Pro · Moonstone</span>
              <span>Scroll to drop into interactive console ↓</span>
            </div>
          </m.div>

          {/* Upward vertical airflow streaks during Act 5 Three.js 3D gravity tumble */}
          <m.div
            aria-hidden="true"
            style={{ opacity: airflowOpacity, y: airflowY }}
            className="pointer-events-none absolute inset-0 z-[15] mx-auto max-w-3xl will-change-transform"
          >
            <div className="absolute top-[10%] left-[12%] h-44 w-px bg-gradient-to-b from-transparent via-[#c4b1f8]/35 to-transparent" />
            <div className="absolute top-[32%] left-[24%] h-56 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
            <div className="absolute top-[18%] right-[14%] h-48 w-px bg-gradient-to-b from-transparent via-[#c4b1f8]/35 to-transparent" />
            <div className="absolute top-[46%] right-[25%] h-60 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
            <div className="absolute top-[64%] left-[18%] h-44 w-px bg-gradient-to-b from-transparent via-[#9b7ce8]/30 to-transparent" />
            <div className="absolute top-[70%] right-[18%] h-44 w-px bg-gradient-to-b from-transparent via-[#9b7ce8]/30 to-transparent" />
          </m.div>

          {/*
            LAYER 4A (z-[18]): BACK HAND LAYER (Open Hand Reaching Up -> Gripping Palm -> Open Hand Releasing!)
          */}
          <m.div
            aria-hidden="true"
            style={{
              x: handGroupX,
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
            LAYER 4B (z-20): PURE THREE.JS 3D GOOGLE PIXEL 10 PRO MOONSTONE
            Dynamically viewport-scaled to match hand & Section 2 on phones, 11"+ laptops, and desktops!
          */}
          <Suspense fallback={null}>
            <FilumPhone3DCanvas progress={p} metricsRef={metricsRef} metricsKey={metricsKey} />
          </Suspense>

          {/*
            LAYER 4C (z-[25]): ARTICULATED FRONT FINGERS + THUMB (strictly pointer-events-none)
            Close INWARD around the 3D Pixel during Grab, hold firm, then uncurl OUTWARD before 360° fall!
          */}
          <m.div
            aria-hidden="true"
            style={{
              x: handGroupX,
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
        PART B (Section 2): OVERLAPS FINAL VIEWPORT OF PART A (`margin-top: -(100vh - 72px)`) SO THIS GLASS CARD
        RISES UP DIRECTLY BENEATH THE CENTERED SPINNING 3D PIXEL 10 PRO MOONSTONE & CATCHES IT WITH ZERO GAP!
        Once landed (p = 1.0), 100% live interactive demo right above Windows Command Prompt (filum-daemon.exe).
      */}
      <section
        id="console"
        ref={section2Ref}
        style={{ marginTop: 'calc(-1 * (100vh - 72px))' }}
        className="relative z-10 mx-auto max-w-5xl scroll-mt-[72px] px-4 pt-6 pb-20 sm:px-6 sm:pt-8 sm:pb-24"
      >
        <div className="liquid-glass rounded-[28px] p-4 sm:rounded-[32px] sm:p-6 lg:p-8">
          <div className="flex flex-col items-center">
            {/* Top Center: Android Companion Label + Live Interactive 2D Pixel 10 Pro Moonstone */}
            <div className="mb-3 flex w-[310px] max-w-full items-center justify-between gap-2 px-1">
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-white/85">
                <Smartphone className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
                <span>Android Companion</span>
              </span>
              <span className="shrink-0 whitespace-nowrap font-mono text-[10px] text-white/45">
                Interactive · Pixel 10 Pro
              </span>
            </div>

            <div
              ref={section2PhoneRef}
              style={{ width: `${landedBoxW}px`, height: `${landedBoxH}px` }}
              className="flex items-start justify-center"
            >
              <m.div
                style={{
                  opacity: section2PhoneOpacity,
                  scale: metrics.landingScale,
                  transformOrigin: 'top center',
                }}
              >
                <FilumMobilePhone
                  activeTab={mobileTab}
                  onTabChange={setMobileTab}
                  onEvent={pushEvent}
                />
              </m.div>
            </div>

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
