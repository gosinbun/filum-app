import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ChevronDown,
  Minus,
  Plus,
  Smartphone,
  Square,
  Terminal,
  X,
} from 'lucide-react';
import { FilumMobilePhone, MobileNavTab } from '../ui/FilumMobilePhone';
import { SectionEyebrow } from '../ui/Primitives';
import { EASE_CINEMATIC, SweepReveal } from '../ui/MotionPrimitives';

interface HeroToConsoleStageProps {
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

const FilumAsciiBanner: React.FC = React.memo(() => (
  <svg
    viewBox="0 0 260 60"
    className="h-10 w-auto max-w-full sm:h-12 xl:h-14"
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
 * Crisp CSS/vector Studio Desktop Monitor representing "Your Desk" at scrollY = 0.
 * Zero external image payload, 100% Retina sharp during zoom-in.
 */
const DesktopMonitorVisual: React.FC = React.memo(() => (
  <div className="relative mx-auto flex w-full max-w-[740px] flex-col items-center select-none">
    {/* Soft violet screen reflection glow behind bezel */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10"
      style={{
        background:
          'radial-gradient(ellipse 68% 60% at 50% 48%, rgba(101, 68, 183, 0.28) 0%, rgba(59, 40, 107, 0.12) 48%, rgba(15, 15, 15, 0) 76%)',
      }}
    />

    {/* Monitor Frame */}
    <div className="w-full rounded-[22px] border border-white/15 bg-gradient-to-b from-[#23212c] to-[#111017] p-[10px] shadow-[0_36px_90px_-24px_rgba(0,0,0,0.95)] ring-1 ring-white/[0.06] sm:rounded-[26px] sm:p-3">
      {/* Inner 16:10 Display Glass */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#0b0a10]">
        {/* Top subtle OS window bar */}
        <div className="flex h-8 items-center justify-between border-b border-white/[0.07] bg-[#14131b] px-3.5 text-[10px] text-white/55">
          <div className="flex items-center gap-2 font-mono">
            <span className="h-2 w-2 rounded-full bg-[#9b7ce8]" />
            <span translate="no" className="text-white/80">
              WORKSTATION-01
            </span>
            <span className="hidden text-white/35 sm:inline">— C:\Users\alex\projects\acme-web</span>
          </div>
          <span className="font-mono text-[9.5px] text-white/40">Windows Host</span>
        </div>

        {/* Desktop Split Workspace (Code Editor Left + Active Daemon Terminal Right) */}
        <div className="grid h-[calc(100%-32px)] grid-cols-12">
          {/* Left File Tree + Code Editor */}
          <div className="col-span-7 flex flex-col border-r border-white/[0.07] bg-[#0d0c13] p-4 text-left font-mono text-[10px] leading-relaxed sm:p-5 sm:text-[11px]">
            <div className="mb-3 flex items-center gap-2 text-[10px] text-white/45">
              <span className="rounded bg-white/[0.06] px-2 py-0.5 text-white/80">auth.ts</span>
              <span>workspace.ts</span>
              <span className="hidden sm:inline">routes.ts</span>
            </div>

            <div className="space-y-1 text-white/60">
              <div>
                <span className="mr-3 text-white/25">01</span>
                <span className="text-[#c4b1f8]">export function</span>{' '}
                <span className="text-white/90">guardWorkspacePath</span>(target: string) {'{'}
              </div>
              <div>
                <span className="mr-3 text-white/25">02</span>
                <span className="pl-3 text-white/75">const resolved = resolveLocalPath(target);</span>
              </div>
              <div>
                <span className="mr-3 text-white/25">03</span>
                <span className="pl-3 text-[#c4b1f8]">if</span> (!isInsideRoot(resolved)) {'{'}
              </div>
              <div>
                <span className="mr-3 text-white/25">04</span>
                <span className="pl-6 text-rose-300/80">throw new Error(&apos;Blocked outside root&apos;);</span>
              </div>
              <div>
                <span className="mr-3 text-white/25">05</span>
                <span className="pl-3">{'}'}</span>
              </div>
              <div>
                <span className="mr-3 text-white/25">06</span>
                <span className="pl-3 text-[#c4b1f8]">return</span> resolved;
              </div>
              <div>
                <span className="mr-3 text-white/25">07</span>
                {'}'}
              </div>
            </div>

            <div className="mt-auto flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[9.5px] text-white/40">
              <span>main · clean checkpoint</span>
              <span>Local Disk</span>
            </div>
          </div>

          {/* Right Mini Daemon Terminal inside the Desktop Screen */}
          <div className="col-span-5 flex flex-col justify-between bg-[#09080d] p-4 text-left font-mono text-[9.5px] leading-relaxed sm:p-5 sm:text-[10.5px]">
            <div>
              <div className="text-white/45">C:\Users\alex\projects&gt;</div>
              <div className="text-white/90">filum-daemon.exe</div>
              <div className="mt-3 space-y-1 text-white/70">
                <div>
                  <span className="text-[#c4b1f8]">◆</span> Filum Daemon · v1.0.0
                </div>
                <div>
                  <span className="text-[#c4b1f8]">✓</span> Owner: @alexdev
                </div>
                <div>
                  <span className="text-[#c4b1f8]">✓</span> Antigravity · OpenCode
                </div>
                <div>
                  <span className="text-[#c4b1f8]">✓</span> Ready for Android
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[9px] text-white/60">
              <div className="text-[#c4b1f8]">● Waiting for companion</div>
              <div className="mt-0.5 truncate text-white/45">CPU 11% · RAM 8.4/32G</div>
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
 * Windows Command Prompt Daemon Panel (Left Column of Section 2).
 */
const WindowsDaemonPanel: React.FC<{
  mobileTab: MobileNavTab;
  liveEvents: string[];
  onSelectTab: (tab: MobileNavTab, log: string) => void;
}> = React.memo(({ mobileTab, liveEvents, onSelectTab }) => (
  <div className="flex min-w-0 flex-col">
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

/**
 * Unified Section 1 + Section 2 Cinematic Scroll Stage:
 * 1) Desktop Monitor stands centered ("Your Desk")
 * 2) Scroll zooms straight into the Monitor
 * 3) Studio Hand rises holding the LIVE interactive Filum Android phone while "Your Desk. / In Your Pocket."
 *    emerges slowly behind the hand & phone (user can click & demo the app right while it's held!)
 * 4) Scroll further -> fingertips peel away & hand releases grip -> the SAME live phone drops/glides
 *    cleanly into the right slot of Section 2's glassmorphism card beside Windows CMD (filum-daemon.exe).
 */
export const HeroToConsoleStage: React.FC<HeroToConsoleStageProps> = ({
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
  const [consoleInteractive, setConsoleInteractive] = useState(false);
  const [phoneInteractive, setPhoneInteractive] = useState(false);

  // Dynamic landing coordinates measured directly from Section 2's right column slot
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const phoneSlotRef = useRef<HTMLDivElement>(null);
  const consoleInteractiveRef = useRef(false);
  const phoneInteractiveRef = useRef(false);

  const [landing, setLanding] = useState({ dx: 295, dy: 28, fitScale: 0.94 });

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /**
   * Measure the EXACT untransformed layout center of `phoneSlotRef` relative to `stageRef`.
   * Walking `offsetLeft`/`offsetTop` ignores CSS transforms (`translateY`, `scale`) applied by
   * Framer Motion during scroll entry, guaranteeing pixel-accurate phone landing at p = 1.0.
   */
  const measureLanding = useCallback(() => {
    const stage = stageRef.current;
    const slot = phoneSlotRef.current;
    if (!stage || !slot) return;

    let slotCx = slot.offsetWidth / 2;
    let slotCy = slot.offsetHeight / 2;
    let curr: HTMLElement | null = slot;
    let reachedStage = false;

    while (curr && curr !== stage) {
      slotCx += curr.offsetLeft;
      slotCy += curr.offsetTop;
      const next = curr.offsetParent as HTMLElement | null;
      if (next === stage) {
        reachedStage = true;
        break;
      }
      curr = next;
    }

    const stageCx = stage.offsetWidth / 2;
    const stageCy = stage.offsetHeight / 2;

    if (!reachedStage) {
      const stageRect = stage.getBoundingClientRect();
      const slotRect = slot.getBoundingClientRect();
      slotCx = slotRect.left - stageRect.left + slotRect.width / 2;
      slotCy = slotRect.top - stageRect.top + slotRect.height / 2;
    }

    // Fit cleanly inside shorter laptops (720-768px) while staying generous on 900px+ desktops
    const availH = stage.offsetHeight;
    const fitScale = Number(Math.min(0.95, Math.max(0.74, (availH - 140) / 650)).toFixed(3));
    const dx = Math.round((slotCx - stageCx) * 10) / 10;
    const dy = Math.round((slotCy - stageCy) * 10) / 10;

    setLanding((prev) =>
      Math.abs(prev.dx - dx) < 0.5 &&
      Math.abs(prev.dy - dy) < 0.5 &&
      Math.abs(prev.fitScale - fitScale) < 0.005
        ? prev
        : { dx, dy, fitScale }
    );
  }, []);

  useLayoutEffect(() => {
    if (!isDesktop || prefersReduced) return;
    measureLanding();
    const ro = new ResizeObserver(() => measureLanding());
    if (stageRef.current) ro.observe(stageRef.current);
    if (phoneSlotRef.current) ro.observe(phoneSlotRef.current);
    window.addEventListener('resize', measureLanding, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureLanding);
    };
  }, [isDesktop, prefersReduced, measureLanding]);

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

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  // Tight, responsive spring for silky scroll tracking with zero mushiness
  const p = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    mass: 0.22,
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const canTouchPhone = latest >= 0.3;
    if (canTouchPhone !== phoneInteractiveRef.current) {
      phoneInteractiveRef.current = canTouchPhone;
      setPhoneInteractive(canTouchPhone);
    }

    const ready = latest >= 0.78;
    if (ready !== consoleInteractiveRef.current) {
      consoleInteractiveRef.current = ready;
      setConsoleInteractive(ready);
    }
  });

  // --- Stage 1: Desktop Monitor Zoom-In (0.00 -> 0.32) ---
  const cueOpacity = useTransform(p, [0.0, 0.08], [1, 0]);
  const monitorScale = useTransform(p, [0.02, 0.3], [1, 2.85]);
  const monitorY = useTransform(p, [0.02, 0.3], [0, 32]);
  const monitorOpacity = useTransform(p, [0.0, 0.21, 0.32], [1, 1, 0]);

  // --- Stage 2: Back-Layer "Your Desk. / In Your Pocket." (appears behind hand & phone: 0.28 -> 0.68) ---
  const heroTextOpacity = useTransform(p, [0.28, 0.42, 0.6, 0.7], [0, 1, 1, 0]);
  const heroTextY = useTransform(p, [0.28, 0.44, 0.6, 0.7], [46, 0, 0, -42]);
  const heroTextScale = useTransform(p, [0.28, 0.44], [0.94, 1]);

  // --- Stage 2 -> 3 -> 4: Single Live Interactive Phone (rises in hand -> holds -> drops into Section 2 right slot) ---
  // While held in hand (0.42..0.63), phone rests slightly below dead center (+44px) so "Your Desk." stays crisp above it
  const phoneOpacity = useTransform(p, [0.25, 0.34, 1], [0, 1, 1]);
  const phoneX = useTransform(p, [0, 0.64, 0.87, 1], [0, 0, landing.dx, landing.dx]);
  const phoneY = useTransform(
    p,
    [0.25, 0.42, 0.63, 0.73, 0.87, 1],
    [420, 44, 44, 72, landing.dy, landing.dy]
  );
  const phoneRotate = useTransform(p, [0.25, 0.42, 0.63, 0.74, 0.87], [2, 0, 0, -3.5, 0]);
  const phoneScale = useTransform(
    p,
    [0.25, 0.42, 0.63, 0.87],
    [landing.fitScale * 0.9, landing.fitScale * 0.92, landing.fitScale * 0.92, landing.fitScale]
  );

  // --- Hand Release Choreography (front fingertips peel off first, palm lowers & rotates away) ---
  const handFrontOpacity = useTransform(p, [0.25, 0.35, 0.62, 0.72], [0, 1, 1, 0]);
  const handFrontX = useTransform(p, [0.62, 0.73], [0, 18]);
  const handFrontY = useTransform(p, [0.62, 0.73], [0, 44]);

  const handBackOpacity = useTransform(p, [0.25, 0.35, 0.64, 0.79], [0, 1, 1, 0]);
  const handBackY = useTransform(p, [0.64, 0.8], [0, 230]);
  const handBackRotate = useTransform(p, [0.64, 0.8], [0, -7]);

  // --- Stage 4: Section 2 Glassmorphism Card + Windows CMD materialize beside the landed phone ---
  const consoleCardOpacity = useTransform(p, [0.76, 0.9], [0, 1]);
  const consoleCardY = useTransform(p, [0.76, 0.9], [34, 0]);
  const consoleCardScale = useTransform(p, [0.76, 0.9], [0.975, 1]);

  const active = skipIntro || introReady;

  // --- Clean Mobile / Reduced-Motion Streamlined Layout (< 1024px) ---
  if (!isDesktop || prefersReduced) {
    return (
      <div id="top" className="relative z-10">
        {/* Section 1: Mobile Hero — Monitor + Held Phone with "Your Desk. / In Your Pocket." behind */}
        <section className="mx-auto flex max-w-6xl flex-col items-center px-6 pt-10 pb-14 text-center">
          <SweepReveal active={active} direction="center" delay={skipIntro ? 0 : 0.05} duration={0.7}>
            <SectionEyebrow label="Local-First AI Console" tag="Windows + Android" />
          </SweepReveal>

          <div className="relative mt-8 flex w-full flex-col items-center">
            <h1 className="relative z-10 text-4xl font-semibold tracking-tight leading-[0.98] text-white sm:text-6xl">
              <SweepReveal active={active} direction="left" delay={skipIntro ? 0 : 0.14} duration={0.8}>
                Your Desk.
              </SweepReveal>
              <SweepReveal active={active} direction="left" delay={skipIntro ? 0 : 0.28} duration={0.86}>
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

        {/* Section 2: Unified Glassmorphism Card (Windows Daemon + 6.67" Android Companion) */}
        <section id="console" className="mx-auto max-w-6xl px-6 py-10">
          <div className="liquid-glass rounded-[28px] p-4 sm:p-6">
            <div className="grid min-w-0 items-center gap-8">
              <WindowsDaemonPanel
                mobileTab={mobileTab}
                liveEvents={liveEvents}
                onSelectTab={handleSelectTab}
              />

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
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // --- Full Desktop Cinematic Sticky Runway (Monitor -> Zoom -> Hand + Live Phone + Tagline -> Release Drop -> Section 2) ---
  return (
    <div id="top" ref={runwayRef} className="relative z-10 h-[400vh]">
      {/* Anchor target for Navbar "Preview" (#console) scrolls straight to the landed Section 2 state */}
      <div
        id="console"
        aria-hidden="true"
        className="pointer-events-none absolute top-[72%] left-0 h-px w-full"
      />

      {/* Sticky Viewport Stage pinned cleanly below the 72px Sticky Navbar */}
      <div
        ref={stageRef}
        className="sticky top-[72px] flex h-[calc(100vh-72px)] w-full items-center justify-center overflow-hidden"
      >
        {/* LAYER 1 (Stage 0-1): Desktop Studio Monitor -> Zooms straight into the screen */}
        <m.div
          initial={skipIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={skipIntro ? { duration: 0 } : { duration: 0.85, delay: 0.1, ease: EASE_CINEMATIC }}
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
              transformOrigin: '50% 44%',
            }}
            className="w-full max-w-[min(740px,84vh)] will-change-transform"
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

        {/* LAYER 2 (Stage 2): Giant "Your Desk. / In Your Pocket." BEHIND the Hand & Interactive Phone */}
        <m.div
          style={{
            opacity: heroTextOpacity,
            y: heroTextY,
            scale: heroTextScale,
          }}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-start px-6 pt-[5.5vh] text-center will-change-transform"
        >
          <h1 className="select-none text-6xl font-semibold tracking-[-0.04em] leading-[0.94] text-white lg:text-[6.2rem] xl:text-[8rem]">
            <span className="block text-white/95">Your Desk.</span>
            <span className="mt-2 block text-white/85">In Your Pocket.</span>
          </h1>

          {/* Quiet unobstructed side cues flanking the held phone */}
          <div className="mt-auto mb-10 flex w-full max-w-6xl items-center justify-between px-4 font-mono text-[11px] tracking-wider text-white/45 uppercase">
            <span>Interactive preview · tap inside the phone</span>
            <span>Scroll to release &amp; pair ↓</span>
          </div>
        </m.div>

        {/* LAYER 3 (Stage 4): Section 2 Glassmorphism Card + Windows CMD Daemon (Phone lands in right slot!) */}
        <m.div
          style={{
            opacity: consoleCardOpacity,
            y: consoleCardY,
            scale: consoleCardScale,
          }}
          className={`absolute inset-x-0 z-[15] mx-auto w-full max-w-6xl px-6 will-change-transform ${
            consoleInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div className="liquid-glass rounded-[32px] p-5 lg:p-7">
            <div className="grid min-w-0 items-center gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Left 7 Columns: Windows PC Host Daemon */}
              <div className="min-w-0 lg:col-span-7">
                <WindowsDaemonPanel
                  mobileTab={mobileTab}
                  liveEvents={liveEvents}
                  onSelectTab={handleSelectTab}
                />
              </div>

              {/* Right 5 Columns: Exact Measured Landing Pad for the Dropped Phone */}
              <div className="flex min-w-0 flex-col items-center justify-center lg:col-span-5">
                <div
                  style={{ width: `${Math.round(286 * landing.fitScale)}px` }}
                  className="mb-2.5 flex items-center justify-between px-1"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85">
                    <Smartphone className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
                    <span>Android Companion</span>
                  </span>
                  <span className="font-mono text-[10px] text-white/45">Interactive · 6.67&quot;</span>
                </div>

                {/* Invisible exact-size landing target measured by ResizeObserver */}
                <div
                  ref={phoneSlotRef}
                  aria-hidden="true"
                  style={{
                    width: `${Math.round(286 * landing.fitScale)}px`,
                    height: `${Math.round(608 * landing.fitScale)}px`,
                  }}
                />
              </div>
            </div>
          </div>
        </m.div>

        {/*
          LAYER 4 (Stage 2 -> 3 -> 4): SINGLE LIVE INTERACTIVE PHONE + 2-LAYER STUDIO HAND
          Exact same React component instance stays mounted & interactive from held-in-hand
          all the way until landing inside Section 2!
        */}
        <m.div
          style={{
            opacity: phoneOpacity,
            x: phoneX,
            y: phoneY,
            rotate: phoneRotate,
            scale: phoneScale,
          }}
          className={`relative z-20 will-change-transform ${
            phoneInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {/* Back Hand Layer (wrist, palm, back fingers — strictly pointer-events-none) */}
          <m.img
            src="/hand-back.webp"
            alt=""
            aria-hidden="true"
            width={420}
            height={981}
            decoding="async"
            draggable={false}
            style={{
              opacity: handBackOpacity,
              y: handBackY,
              rotate: handBackRotate,
              left: '-129px',
              top: '-9px',
              width: '539px',
              height: '1259px',
              maxWidth: 'none',
            }}
            className="pointer-events-none absolute -z-10 select-none will-change-transform"
          />

          {/* Live Interactive 6.67" Filum Android Companion (100% interactive while held & after landing!) */}
          <div className="relative z-10">
            <FilumMobilePhone
              activeTab={mobileTab}
              onTabChange={setMobileTab}
              onEvent={pushEvent}
            />
          </div>

          {/* Front Fingertips + Thumb Bezel Wrap (peels off first during release, strictly pointer-events-none) */}
          <m.img
            src="/hand-front.webp"
            alt=""
            aria-hidden="true"
            width={420}
            height={981}
            decoding="async"
            draggable={false}
            style={{
              opacity: handFrontOpacity,
              x: handFrontX,
              y: handFrontY,
              left: '-129px',
              top: '-9px',
              width: '539px',
              height: '1259px',
              maxWidth: 'none',
            }}
            className="pointer-events-none absolute z-20 select-none will-change-transform"
          />
        </m.div>
      </div>
    </div>
  );
};

export default HeroToConsoleStage;
