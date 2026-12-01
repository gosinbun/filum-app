import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Check,
  Cpu,
  GitCompareArrows,
  Moon,
  RotateCcw,
  Sliders,
  Terminal,
} from 'lucide-react';
import { SectionEyebrow } from '../ui/Primitives';

/**
 * Section 3: Pinned Vertical-to-Horizontal Scroll Deck matching the user's wireframe:
 * - Header block ([ Text ]) anchored top-left
 * - Horizontal glassmorphism cards flush with the heading left edge (left side hard-clipped at x=0
 *   so scrolling cards never bleed past the heading left boundary, while entering cleanly from the right)
 * - Split entrance/exit blur observers guarantee razor-sharp focus throughout the entire pinned runway.
 */
export const WorkflowHorizontalSection: React.FC = () => {
  const runwayRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const [maxTranslate, setMaxTranslate] = useState(960);
  const [activeCard, setActiveCard] = useState(0);

  // Interactive mini-demo states inside each card
  const [approval, setApproval] = useState<'pending' | 'yes' | 'always' | 'no'>('pending');
  const [undone, setUndone] = useState(false);
  const [provider, setProvider] = useState<'agy' | 'opencode'>('agy');
  const [sleepConfirm, setSleepConfirm] = useState<'idle' | 'confirm' | 'sent'>('idle');

  const measureRail = () => {
    if (!railRef.current || !viewportRef.current) return;
    const distance = Math.max(0, railRef.current.scrollWidth - viewportRef.current.clientWidth);
    setMaxTranslate(distance);
  };

  useLayoutEffect(() => {
    measureRail();
    const ro = new ResizeObserver(() => measureRail());
    if (railRef.current) ro.observe(railRef.current);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener('resize', measureRail);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureRail);
    };
  }, []);

  useEffect(() => {
    document.fonts?.ready?.then(measureRail).catch(() => {});
  }, []);

  // Horizontal scroll progress while pinned inside the runway
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  // Separate entrance & exit observers so the section is ALWAYS razor-sharp (blur: none)
  // before pinning starts and throughout the entire pinned horizontal travel!
  const { scrollYProgress: enterRaw } = useScroll({
    target: runwayRef,
    offset: ['start end', 'start 0.62'],
  });

  const { scrollYProgress: exitRaw } = useScroll({
    target: runwayRef,
    offset: ['end 0.38', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.38,
  });
  const enterSmooth = useSpring(enterRaw, { stiffness: 200, damping: 32, mass: 0.3 });
  const exitSmooth = useSpring(exitRaw, { stiffness: 200, damping: 32, mass: 0.3 });

  const x = useTransform(smoothProgress, [0.04, 0.94], [0, -maxTranslate]);
  const progressBarScale = useTransform(smoothProgress, [0.04, 0.94], [0.25, 1]);

  const stageFilter = useTransform([enterSmooth, exitSmooth], ([en, ex]: number[]) => {
    if (prefersReduced) return 'none';
    const inBlur = Math.pow(1 - Math.max(0, Math.min(1, en)), 2) * 9;
    const outBlur = Math.pow(Math.max(0, Math.min(1, ex)), 2) * 8;
    const px = Math.max(inBlur, outBlur);
    return px < 0.25 ? 'none' : `blur(${px.toFixed(2)}px)`;
  });

  const stageOpacity = useTransform([enterSmooth, exitSmooth], ([en, ex]: number[]) => {
    if (prefersReduced) return 1;
    const inAlpha = 0.4 + Math.max(0, Math.min(1, en)) * 0.6;
    const outAlpha = 1 - Math.max(0, Math.min(1, ex)) * 0.5;
    return Math.min(inAlpha, outAlpha);
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const clamped = Math.max(0, Math.min(0.999, (latest - 0.04) / 0.9));
    setActiveCard(Math.min(3, Math.floor(clamped * 4)));
  });

  const cardWidthClass =
    'liquid-glass flex w-[84vw] max-w-[460px] shrink-0 flex-col justify-between rounded-[28px] p-5 sm:w-[460px] lg:w-[500px] lg:p-6';

  return (
    <section
      id="workflow"
      ref={runwayRef}
      aria-label="Daily workflow showcase"
      className={prefersReduced ? 'relative z-10 py-20' : 'relative z-10 h-[310vh]'}
    >
      {/* Subtle violet atmospheric mist seam above section */}
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto h-12 w-full max-w-4xl rounded-full blur-[64px]"
        style={{
          background:
            'radial-gradient(ellipse 65% 100% at 50% 50%, rgba(101, 68, 183, 0.16) 0%, rgba(59, 40, 107, 0.10) 48%, transparent 100%)',
        }}
      />

      {/* Sticky Viewport Container (NO transform/filter on this sticky element itself) */}
      <div
        className={
          prefersReduced
            ? 'mx-auto max-w-6xl px-6'
            : 'sticky top-[72px] flex h-[calc(100vh-72px)] flex-col justify-center overflow-x-clip py-6'
        }
      >
        <motion.div
          style={prefersReduced ? undefined : { filter: stageFilter, opacity: stageOpacity }}
          className="mx-auto w-full max-w-6xl px-6"
        >
          {/* Top-Left [ Text ] Block matching user's wireframe */}
          <div className="mb-6 flex flex-col justify-between gap-4 md:mb-7 md:flex-row md:items-end">
            <div className="max-w-xl">
              <SectionEyebrow label="Daily Workflow" tag="Built Into Filum" />
              <h2 className="mt-3 text-3xl font-semibold tracking-tight leading-[1.04] text-white md:text-5xl">
                Real control from your phone.
              </h2>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-white/60">
                Every action maps straight to what Filum ships today—keep scrolling to glide through each step.
              </p>
            </div>

            {/* Compact Scroll Progress Indicator */}
            {!prefersReduced && (
              <div className="flex items-center gap-3 self-start md:self-end">
                <span className="font-mono text-xs text-white/55 tabular-nums">
                  0{activeCard + 1} <span className="text-white/25">/</span> 04
                </span>
                <div className="h-1 w-28 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    style={{ scaleX: progressBarScale, transformOrigin: 'left center' }}
                    className="h-full w-full rounded-full bg-[#9b7ce8]"
                  />
                </div>
              </div>
            )}
          </div>

          {/*
            Horizontal Card Viewport:
            clip-path: inset(-16px -100vw -16px 0px) clips strictly at the left edge (x=0,
            flush with the heading above) while allowing cards to enter naturally from the right!
          */}
          <div
            ref={viewportRef}
            className={prefersReduced ? 'overflow-x-auto pb-4' : 'relative'}
            style={
              prefersReduced
                ? undefined
                : { clipPath: 'inset(-16px -100vw -16px 0px)' }
            }
          >
            <motion.div
              ref={railRef}
              style={prefersReduced ? undefined : { x }}
              className="flex w-max items-stretch gap-5 pr-6 md:gap-7"
            >
              {/* CARD 01: Interactive Command Approval */}
              <article className={cardWidthClass}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#261a45] text-[#c4b1f8]">
                      <Terminal className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-white/35">01</span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
                    Approve before commands run
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/60">
                    When an agent asks to execute a terminal command, Filum pauses and sends a clear confirmation card
                    to Android.
                  </p>
                </div>

                {/* Interactive Mini Preview */}
                <div className="mt-6 rounded-2xl border border-white/10 bg-[#0d0c12]/90 p-4">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#c4b1f8]">Confirm Command</span>
                    <span className="text-white/40">
                      {approval === 'pending' ? 'Waiting on tap' : 'Recorded'}
                    </span>
                  </div>
                  <code
                    translate="no"
                    className="mt-2 block rounded-lg bg-black/50 px-3 py-2 font-mono text-xs text-white/90"
                  >
                    npm test -- auth-middleware
                  </code>

                  {approval === 'pending' ? (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setApproval('yes')}
                        className="rounded-xl bg-white py-2 text-xs font-semibold text-black transition-colors hover:bg-white/90 cursor-pointer"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setApproval('always')}
                        className="rounded-xl border border-white/15 bg-white/[0.06] py-2 text-xs font-medium text-white transition-colors hover:border-[#6544b7] cursor-pointer"
                      >
                        Always
                      </button>
                      <button
                        type="button"
                        onClick={() => setApproval('no')}
                        className="rounded-xl border border-white/10 bg-transparent py-2 text-xs font-medium text-white/65 transition-colors hover:text-white cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-[11px]">
                      <span className="inline-flex items-center gap-1.5 text-[#d5c6ff]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {approval === 'no'
                          ? 'Command declined safely'
                          : approval === 'always'
                            ? 'Approved for this session'
                            : 'Approved once on WORKSTATION-01'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setApproval('pending')}
                        className="text-white/50 underline hover:text-white cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  )}
                </div>
              </article>

              {/* CARD 02: Read-Only Diff & 1-Tap Git Checkpoint Undo */}
              <article className={cardWidthClass}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#261a45] text-[#c4b1f8]">
                      <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-white/35">02</span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
                    Inspect diffs &amp; undo in one tap
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/60">
                    Before a prompt edits files in a Git repo, Filum saves an isolated local checkpoint so you can roll
                    back cleanly without branch clutter.
                  </p>
                </div>

                {/* Interactive Mini Preview */}
                <div className="mt-6 rounded-2xl border border-white/10 bg-[#0d0c12]/90 p-4">
                  <div className="flex items-center justify-between font-mono text-[10.5px]">
                    <span translate="no" className="text-white/85">
                      [M] src/middleware/auth.ts
                    </span>
                    <span className="text-white/45 tabular-nums">
                      <span className="text-[#c4b1f8]">+2</span> · <span className="text-rose-300">-1</span>
                    </span>
                  </div>

                  <pre
                    translate="no"
                    className="mt-2.5 overflow-x-auto rounded-lg bg-black/45 p-2.5 font-mono text-[10.5px] leading-relaxed"
                  >
                    <code className="block text-rose-300/85">- return openTarget(filePath);</code>
                    <code className="block text-[#d5c6ff]">+ assertInsideWorkspace(filePath);</code>
                    <code className="block text-[#d5c6ff]">+ return openTarget(filePath);</code>
                  </pre>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] text-white/55">
                      {undone ? 'Reverted to pre-prompt snapshot' : 'Pre-prompt checkpoint saved'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setUndone((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:border-[#6544b7] hover:bg-[#261a45] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>{undone ? 'Re-apply' : '1-Tap Undo'}</span>
                    </button>
                  </div>
                </div>
              </article>

              {/* CARD 03: Switch Providers & Track Quota */}
              <article className={cardWidthClass}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#261a45] text-[#c4b1f8]">
                      <Sliders className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-white/35">03</span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
                    Switch providers &amp; track quota
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/60">
                    Use the CLI tools already installed on your Windows machine—Antigravity and OpenCode—adjust
                    reasoning effort, and watch live quota.
                  </p>
                </div>

                {/* Interactive Mini Preview */}
                <div className="mt-6 rounded-2xl border border-white/10 bg-[#0d0c12]/90 p-4">
                  <div className="inline-flex rounded-full border border-white/10 bg-black/45 p-1">
                    <button
                      type="button"
                      onClick={() => setProvider('agy')}
                      className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                        provider === 'agy' ? 'bg-white text-black' : 'text-white/60 hover:text-white'
                      }`}
                    >
                      Antigravity (agy)
                    </button>
                    <button
                      type="button"
                      onClick={() => setProvider('opencode')}
                      className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                        provider === 'opencode' ? 'bg-white text-black' : 'text-white/60 hover:text-white'
                      }`}
                    >
                      OpenCode
                    </button>
                  </div>

                  <div className="mt-4 space-y-2.5 font-mono text-[11px]">
                    {provider === 'agy' ? (
                      <>
                        <div>
                          <div className="flex justify-between text-white/75">
                            <span>Gemini · Balanced</span>
                            <span className="tabular-nums text-[#c4b1f8]">62%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full w-[62%] rounded-full bg-[#9b7ce8]" />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-white/75">
                            <span>Claude · High Effort</span>
                            <span className="tabular-nums text-[#c4b1f8]">100%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full w-full rounded-full bg-[#6544b7]" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <div className="flex justify-between text-white/75">
                            <span>OpenCode Local Adapter</span>
                            <span className="text-[#c4b1f8]">Ready</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full w-[85%] rounded-full bg-[#9b7ce8]" />
                          </div>
                        </div>
                        <div className="text-[10.5px] text-white/50">
                          Synced installed CLI models directly from WORKSTATION-01
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </article>

              {/* CARD 04: Monitor PC Health & Safe Sleep */}
              <article className={cardWidthClass}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#261a45] text-[#c4b1f8]">
                      <Cpu className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-white/35">04</span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
                    Watch PC health &amp; sleep safely
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/60">
                    Check live CPU, temperature, and RAM load on your workstation, then put the PC to sleep with a
                    confirmation step when you wrap up.
                  </p>
                </div>

                {/* Interactive Mini Preview */}
                <div className="mt-6 rounded-2xl border border-white/10 bg-[#0d0c12]/90 p-4">
                  <div className="flex items-center justify-between font-mono text-[10.5px]">
                    <span translate="no" className="text-white/85">
                      WORKSTATION-01
                    </span>
                    <span className="text-white/45">Windows Host</span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                      <div className="text-[10px] text-white/45">CPU Load</div>
                      <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">
                        11% <span className="text-xs font-normal text-[#c4b1f8]">(64°C)</span>
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                      <div className="text-[10px] text-white/45">Memory</div>
                      <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">8.4 / 32G</div>
                    </div>
                  </div>

                  <div className="mt-3">
                    {sleepConfirm === 'idle' && (
                      <button
                        type="button"
                        onClick={() => setSleepConfirm('confirm')}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] py-2 text-xs font-medium text-white transition-colors hover:border-[#6544b7] hover:bg-[#261a45]/80 cursor-pointer"
                      >
                        <Moon className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
                        <span>Sleep PC</span>
                      </button>
                    )}

                    {sleepConfirm === 'confirm' && (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#6544b7]/50 bg-[#261a45]/60 px-3 py-2">
                        <span className="text-[11px] text-white/85">Put WORKSTATION-01 to sleep?</span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSleepConfirm('sent')}
                            className="rounded-lg bg-white px-2.5 py-1 text-[10.5px] font-semibold text-black cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setSleepConfirm('idle')}
                            className="rounded-lg px-2 py-1 text-[10.5px] text-white/60 hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {sleepConfirm === 'sent' && (
                      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-[11px] text-[#d5c6ff]">
                        <span>Sleep signal queued cleanly</span>
                        <button
                          type="button"
                          onClick={() => setSleepConfirm('idle')}
                          className="text-white/50 underline hover:text-white cursor-pointer"
                        >
                          Reset
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
