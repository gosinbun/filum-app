import React, { useMemo, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  ArrowUpDown,
  Award,
  BatteryFull,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Eye,
  Flame,
  Folder,
  FolderOpen,
  Info,
  Layers,
  LayoutGrid,
  MessageSquare,
  MoreVertical,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Settings,
  Signal,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Trash2,
  User,
  Vibrate,
  Wifi,
  Zap,
} from 'lucide-react';
import { EASE_CINEMATIC } from './MotionPrimitives';

export type MobileNavTab = 'workspace' | 'projects' | 'sessions' | 'settings';

interface FilumMobilePhoneProps {
  activeTab: MobileNavTab;
  onTabChange: (tab: MobileNavTab) => void;
  onEvent?: (message: string) => void;
}

interface PlaceholderProject {
  name: string;
  path: string;
  git: boolean;
  github?: boolean;
}

const WORKSPACE_ROOT = 'C:\\Users\\alex\\projects';

const PROJECTS: PlaceholderProject[] = [
  { name: 'acme-web', path: `${WORKSPACE_ROOT}\\acme-web`, git: true },
  { name: 'storefront-api', path: `${WORKSPACE_ROOT}\\storefront-api`, git: true },
  { name: 'pulse-analytics', path: `${WORKSPACE_ROOT}\\pulse-analytics`, git: true, github: true },
  { name: 'design-tokens', path: `${WORKSPACE_ROOT}\\design-tokens`, git: true, github: true },
  { name: 'mobile-kit', path: `${WORKSPACE_ROOT}\\mobile-kit`, git: false },
  { name: 'notes-cli', path: `${WORKSPACE_ROOT}\\notes-cli`, git: false },
];

const SESSIONS = [
  {
    id: 'sess-1',
    title: 'Refactor auth middleware',
    project: 'acme-web',
    mode: 'Balanced',
    status: 'Idle',
  },
  {
    id: 'sess-2',
    title: 'Add unit tests for checkout',
    project: 'acme-web',
    mode: 'Orchestrator',
    status: 'Idle',
  },
];

/**
 * Pixel-faithful interactive 6.67-inch 20:9 Android companion preview
 * modeled on the real Filum mobile app flow (Workspace, Projects, Sessions, Settings)
 * using 100% generic placeholders (WORKSTATION-01, @alexdev, C:\Users\alex\projects).
 */
export const FilumMobilePhone: React.FC<FilumMobilePhoneProps> = React.memo(({
  activeTab,
  onTabChange,
  onEvent,
}) => {
  const [overviewPage, setOverviewPage] = useState<number>(0);
  const [projectQuery, setProjectQuery] = useState('');
  const [sessionQuery, setSessionQuery] = useState('');
  const [sessionsExpanded, setSessionsExpanded] = useState(true);
  const [reduceMotionPref, setReduceMotionPref] = useState(false);
  const [hapticPref, setHapticPref] = useState(false);

  const filteredProjects = useMemo(
    () =>
      PROJECTS.filter(
        (p) =>
          p.name.toLowerCase().includes(projectQuery.toLowerCase()) ||
          p.path.toLowerCase().includes(projectQuery.toLowerCase())
      ),
    [projectQuery]
  );

  const filteredSessions = useMemo(
    () =>
      SESSIONS.filter(
        (s) =>
          s.title.toLowerCase().includes(sessionQuery.toLowerCase()) ||
          s.project.toLowerCase().includes(sessionQuery.toLowerCase())
      ),
    [sessionQuery]
  );

  const switchTab = (tab: MobileNavTab, logMsg?: string) => {
    onTabChange(tab);
    if (logMsg && onEvent) onEvent(logMsg);
  };

  return (
    <div className="relative mx-auto w-[286px] max-w-full">
      {/* Authentic Google Pixel 10 Pro Moonstone Right-Side Metallic Keys (Power ABOVE Volume Rocker) */}
      <div
        className="pointer-events-none absolute top-[148px] -right-[3.5px] h-9 w-[3.5px] rounded-r-[2px] bg-gradient-to-b from-[#d4dce9] via-[#9aa4b8] to-[#747e92] shadow-[1px_0_3px_rgba(0,0,0,0.6)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-[202px] -right-[3.5px] h-16 w-[3.5px] rounded-r-[2px] bg-gradient-to-b from-[#d4dce9] via-[#9aa4b8] to-[#747e92] shadow-[1px_0_3px_rgba(0,0,0,0.6)]"
        aria-hidden="true"
      />

      {/* Google Pixel 10 Pro Moonstone Polished Cool-Slate Metallic Frame (exact 286x608 outer) */}
      <div className="relative rounded-[42px] bg-gradient-to-br from-[#c6cedd] via-[#8f99ad] to-[#5e677a] p-[2.5px] shadow-[0_28px_70px_-18px_rgba(0,0,0,0.92),0_0_0_1px_rgba(255,255,255,0.12)]">
        {/* Subtle Pixel Antenna Lines on Left & Right Metallic Rails */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-14 left-0 h-[2px] w-[2.5px] bg-[#464e5f]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-14 right-0 h-[2px] w-[2.5px] bg-[#464e5f]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-14 left-0 h-[2px] w-[2.5px] bg-[#464e5f]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-14 right-0 h-[2px] w-[2.5px] bg-[#464e5f]"
        />

        {/* Slim Uniform Black OLED Display Bezel */}
        <div className="relative rounded-[39.5px] border-[5.5px] border-[#0d0e12] bg-[#09090B]">
          <div
            className="relative flex h-[592px] flex-col overflow-hidden rounded-[34px] bg-[#09090B] text-white"
            style={{ contain: 'layout paint' }}
          >
            {/* Android Status Bar with Centered Pixel Selfie Punch-Hole */}
            <div className="flex items-center justify-between bg-[#141418] px-5 pt-2.5 pb-1.5 text-[10px] font-semibold text-white/90">
              <span className="tabular-nums">12:09</span>
              <div
                className="flex h-3 w-3 items-center justify-center rounded-full border border-white/15 bg-black"
                aria-hidden="true"
              >
                <span className="h-1 w-1 rounded-full bg-[#382f5c]" />
              </div>
              <div className="flex items-center gap-1.5 text-white/60">
                <Wifi className="h-3 w-3" aria-hidden="true" />
                <Signal className="h-3 w-3" aria-hidden="true" />
                <BatteryFull className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              </div>
            </div>

          {/* Scrollable App Viewport */}
          <div className="phone-scroll flex-1 overflow-y-auto pb-24" data-lenis-prevent>
            <AnimatePresence mode="wait">
              {activeTab === 'workspace' && (
                <m.div
                  key="workspace"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_CINEMATIC }}
                >
                  {/* Curved Carbon Hero Header with Filament Contour Waves */}
                  <div className="filament-waves-surface rounded-b-[28px] px-3.5 pt-2.5 pb-5">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#c4b1f8] via-[#6544b7] to-[#261a45] text-[10px] font-extrabold text-white ring-1 ring-white/25"
                          aria-hidden="true"
                        >
                          A
                        </span>
                        <span className="truncate text-[10.5px] font-medium text-white/85">Hey alexdev!</span>
                        <span
                          translate="no"
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#6544b7]/55 bg-[#261a45]/70 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold text-[#c4b1f8]"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#9b7ce8]" />
                          WORKSTATION-01
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchTab('settings', 'Opened workstation profile & status')}
                        aria-label="Workstation power status"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-rose-400 transition-colors hover:bg-white/10 cursor-pointer"
                      >
                        <Power className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <h3 className="mt-3 text-[19px] leading-[1.18] font-extrabold tracking-tight text-white">
                      Let&apos;s vibe-code your
                      <br />
                      best project!
                    </h3>

                    <div className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3 py-1.5 font-mono text-[10px] tabular-nums">
                      <span className="text-white/70">
                        CPU <strong className="text-white">11%</strong>{' '}
                        <span className="text-[#c4b1f8]">(64°C)</span>
                      </span>
                      <span className="text-white/30">•</span>
                      <span className="text-white/70">
                        RAM <strong className="text-white">8.4/32G</strong>
                      </span>
                    </div>
                  </div>

                  {/* Action Pills: + New Project & Open Folder */}
                  <div className="grid grid-cols-2 gap-2.5 px-4 pt-3.5">
                    <button
                      type="button"
                      onClick={() => switchTab('projects', 'Ready to scaffold folder inside workspace')}
                      className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-[#141417] px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>New Project</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab('projects', 'Browsing workspace folders on WORKSTATION-01')}
                      className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-[#141417] px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open Folder</span>
                    </button>
                  </div>

                  {/* Overview Header + 4-Card Swipeable Carousel (mirrors referensi_2.mp4) */}
                  <div className="px-3.5 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold tracking-tight text-white">Overview</span>
                      <button
                        type="button"
                        onClick={() => {
                          setOverviewPage((prev) => (prev + 1) % 2);
                          onEvent?.('Swiped Overview summary cards');
                        }}
                        className="font-mono text-[10px] text-white/55 hover:text-white cursor-pointer"
                      >
                        Swipe cards
                      </button>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      {overviewPage === 0 ? (
                        <>
                          {/* Card 1: Tokens & Streak */}
                          <div className="filament-waves-surface flex h-[156px] flex-col justify-between rounded-[22px] border border-white/20 p-2.5">
                            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/10">
                              <Zap className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                            </div>
                            <div>
                              <div className="flex items-center gap-1">
                                <span className="whitespace-nowrap rounded-full bg-[#3b286b]/80 px-1.5 py-0.5 font-mono text-[7.5px] font-bold text-[#d5c6ff]">
                                  Today
                                </span>
                                <span className="whitespace-nowrap rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[7.5px] font-semibold text-white/75">
                                  7d Streak
                                </span>
                              </div>
                              <div className="mt-1.5 text-[13px] font-extrabold tracking-tight tabular-nums text-white">
                                14.2K Tokens
                              </div>
                              <div className="text-[8.5px] leading-tight text-white/55 tabular-nums">
                                Total 2.18M • 12 prompts
                              </div>
                            </div>
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => switchTab('settings', 'Opened Token & Quota usage stats')}
                                aria-label="Open token details"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-black cursor-pointer"
                              >
                                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          {/* Card 2: AGY • OC Usage */}
                          <div className="flex h-[156px] flex-col justify-between rounded-[22px] border border-white/10 bg-[#1C1C22] p-2.5">
                            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/5">
                              <span
                                className="h-3.5 w-3.5 rounded-full border-2 border-dashed border-white/80"
                                aria-hidden="true"
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-1">
                                <span className="whitespace-nowrap rounded-full bg-[#3b286b]/80 px-1.5 py-0.5 font-mono text-[7.5px] font-bold text-[#d5c6ff]">
                                  Usage
                                </span>
                                <span
                                  translate="no"
                                  className="whitespace-nowrap rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[7.5px] font-semibold text-white/75"
                                >
                                  AGY·OC
                                </span>
                              </div>
                              <div className="mt-1.5 text-[13px] font-extrabold tracking-tight tabular-nums text-white">
                                Gemini 62%
                              </div>
                              <div className="text-[8.5px] leading-tight text-white/55 tabular-nums">
                                AGY 62% • Claude 100%
                              </div>
                            </div>
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => setOverviewPage(1)}
                                aria-label="View Quick Note and Skills cards"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white cursor-pointer"
                              >
                                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Card 3: Quick Note (from referensi_2.mp4 00:06) */}
                          <div className="filament-waves-surface flex h-[156px] flex-col justify-between rounded-[22px] border border-white/20 p-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10">
                              <StickyNote className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                            </div>
                            <div>
                              <div className="text-[11px] font-bold text-white">Quick Note</div>
                              <div className="mt-1 text-[9px] leading-relaxed text-white/60">
                                Tap to write a quick note for your next prompt…
                              </div>
                            </div>
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => setOverviewPage(0)}
                                aria-label="Return to token overview"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white cursor-pointer"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          {/* Card 4: Skills · GitHub Presets (from referensi_2.mp4 00:06-00:07) */}
                          <div className="flex h-[156px] flex-col justify-between rounded-[22px] border border-white/10 bg-[#1C1C22] p-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5">
                              <Layers className="h-3.5 w-3.5 text-white/85" aria-hidden="true" />
                            </div>
                            <div>
                              <div className="flex items-center gap-1">
                                <span className="rounded-full bg-[#3b286b]/80 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#d5c6ff]">
                                  Skills
                                </span>
                                <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-white/75">
                                  GitHub
                                </span>
                              </div>
                              <div className="mt-1.5 text-sm font-extrabold tracking-tight text-white">
                                3 Presets
                              </div>
                              <div className="text-[9px] leading-tight text-white/55">
                                Import GitHub skills or craft custom presets
                              </div>
                            </div>
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => setOverviewPage(0)}
                                aria-label="Cycle back to first cards"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white cursor-pointer"
                              >
                                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    {/* 4 Carousel Dots */}
                    <div className="mt-2.5 flex items-center justify-center gap-1.5">
                      {[0, 1].map((idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setOverviewPage(idx)}
                          aria-label={`Overview slide ${idx + 1}`}
                          className={`h-1 rounded-full transition-all cursor-pointer ${
                            overviewPage === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/25'
                          }`}
                        />
                      ))}
                      <span className="h-1 w-1.5 rounded-full bg-white/15" aria-hidden="true" />
                      <span className="h-1 w-1.5 rounded-full bg-white/15" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Pinned & Top Projects (6) */}
                  <div className="px-4 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold tracking-tight text-white">
                        Pinned &amp; Top Projects (6)
                      </span>
                      <button
                        type="button"
                        onClick={() => switchTab('projects', 'Listed all 6 workspace folders')}
                        className="text-[10px] font-semibold text-white/60 hover:text-white cursor-pointer"
                      >
                        See All
                      </button>
                    </div>

                    <div className="mt-2 space-y-2">
                      {PROJECTS.slice(0, 3).map((proj) => (
                        <button
                          key={proj.name}
                          type="button"
                          onClick={() => switchTab('sessions', `Opened sessions for ${proj.name}`)}
                          className="flex w-full items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#141417] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.06] cursor-pointer"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Folder className="h-4 w-4 shrink-0 text-white/80" aria-hidden="true" />
                            <div className="min-w-0">
                              <div translate="no" className="truncate text-[11px] font-bold text-white">
                                {proj.name}
                              </div>
                              <div translate="no" className="truncate font-mono text-[9px] text-white/45">
                                {proj.path}
                              </div>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {proj.github && (
                              <span className="rounded-full bg-[#3b286b]/70 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#d5c6ff]">
                                GitHub
                              </span>
                            )}
                            {proj.git && (
                              <span
                                translate="no"
                                className="rounded-full bg-[#261a45] px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#c4b1f8]"
                              >
                                .git
                              </span>
                            )}
                            <MoreVertical className="h-3.5 w-3.5 text-white/45" aria-hidden="true" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Recent Sessions (matching referensi_2.mp4 00:02-00:03) */}
                  <div className="px-4 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold tracking-tight text-white">Recent Sessions</span>
                      <button
                        type="button"
                        onClick={() => switchTab('sessions', 'Synced recent local sessions')}
                        className="text-[10px] font-semibold text-white/60 hover:text-white cursor-pointer"
                      >
                        See All
                      </button>
                    </div>

                    <div className="mt-2 space-y-2">
                      {SESSIONS.map((sess) => (
                        <button
                          key={sess.id}
                          type="button"
                          onClick={() => switchTab('sessions', `Focused session "${sess.title}"`)}
                          className="flex w-full items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#141417] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.06] cursor-pointer"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#261a45] text-[#c4b1f8]">
                              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-[11px] font-semibold text-white">{sess.title}</div>
                              <div className="truncate font-mono text-[9px] text-white/45">
                                {sess.project} · {sess.mode}
                              </div>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[9px] text-white/45">{sess.status}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </m.div>
              )}

              {activeTab === 'projects' && (
                <m.div
                  key="projects"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_CINEMATIC }}
                  className="space-y-3 p-4"
                >
                  {/* Header: Projects + New */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight text-white">Projects</h3>
                      <p className="mt-0.5 text-[10px] leading-snug text-white/50">
                        Manage project folders &amp; set your preferred order
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEvent?.('Opened New Project dialog inside workspace root')}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-black cursor-pointer"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>New</span>
                    </button>
                  </div>

                  {/* PC WORKSPACE Selector Box */}
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#141417] px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FolderOpen className="h-4 w-4 shrink-0 text-white/75" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="font-mono text-[8px] tracking-wider text-white/40 uppercase">
                          PC WORKSPACE
                        </div>
                        <div translate="no" className="truncate font-mono text-[10px] font-semibold text-white">
                          {WORKSPACE_ROOT}
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-white/75">
                      Change <ChevronDown className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Search + Refresh + Filter */}
                  <div className="flex items-center gap-2">
                    <div className="flex flex-1 items-center gap-2 rounded-full border border-white/10 bg-[#141417] px-3 py-2">
                      <Search className="h-3 w-3 shrink-0 text-white/45" aria-hidden="true" />
                      <input
                        type="text"
                        value={projectQuery}
                        onChange={(e) => setProjectQuery(e.target.value)}
                        placeholder="Search project folders..."
                        aria-label="Search project folders"
                        className="w-full bg-transparent text-[10px] text-white placeholder:text-white/40 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onEvent?.('Refreshed workspace folder tree from WORKSTATION-01')}
                      aria-label="Refresh project folders"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#141417] text-white/70 hover:text-white cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEvent?.('Filtered Git-tracked repositories')}
                      aria-label="Filter projects"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#141417] text-white/70 hover:text-white cursor-pointer"
                    >
                      <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>

                  {/* All Workspace Projects Subheader */}
                  <div className="flex items-center justify-between pt-1 text-[10px]">
                    <span className="font-bold text-white">All Workspace Projects</span>
                    <div className="flex items-center gap-2.5 text-white/60">
                      <span className="inline-flex items-center gap-1">
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" /> Reorder
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FolderOpen className="h-3 w-3" aria-hidden="true" /> Open
                      </span>
                    </div>
                  </div>

                  {/* Folder List (.git / GitHub / No-Git badges) */}
                  <div className="space-y-2">
                    {filteredProjects.map((proj) => (
                      <button
                        key={proj.name}
                        type="button"
                        onClick={() => switchTab('sessions', `Selected project ${proj.name}`)}
                        className="flex w-full items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#141417] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.06] cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Folder className="h-4 w-4 shrink-0 text-white/80" aria-hidden="true" />
                          <div className="min-w-0">
                            <div translate="no" className="truncate text-[11px] font-bold text-white">
                              {proj.name}
                            </div>
                            <div translate="no" className="truncate font-mono text-[9px] text-white/45">
                              {proj.path}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {proj.github && (
                            <span className="rounded-full bg-[#3b286b]/70 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#d5c6ff]">
                              GitHub
                            </span>
                          )}
                          {proj.git ? (
                            <span className="rounded-full bg-[#261a45] px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#c4b1f8]">
                              .git
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 font-mono text-[8px] font-bold text-amber-400">
                              No-Git
                            </span>
                          )}
                          <MoreVertical className="h-3.5 w-3.5 text-white/45" aria-hidden="true" />
                        </div>
                      </button>
                    ))}
                  </div>
                </m.div>
              )}

              {activeTab === 'sessions' && (
                <m.div
                  key="sessions"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_CINEMATIC }}
                  className="space-y-3.5 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight text-white">Sessions</h3>
                      <p className="mt-0.5 text-[10px] text-white/50">
                        Chat session history grouped by project folder
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEvent?.('Synced session index from WORKSTATION-01')}
                      aria-label="Refresh sessions"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#141417] text-white/75 hover:text-white cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Session Search */}
                  <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#141417] px-3 py-2">
                    <Search className="h-3 w-3 shrink-0 text-white/45" aria-hidden="true" />
                    <input
                      type="text"
                      value={sessionQuery}
                      onChange={(e) => setSessionQuery(e.target.value)}
                      placeholder="Search project folder or chat session..."
                      aria-label="Search sessions"
                      className="w-full bg-transparent text-[10px] text-white placeholder:text-white/40 focus:outline-none"
                    />
                  </div>

                  {/* Folder Group Header */}
                  <button
                    type="button"
                    onClick={() => setSessionsExpanded((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-xl px-1 py-1 text-left cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 text-[11px] font-bold text-white">
                      <Folder className="h-3.5 w-3.5 text-white/80" aria-hidden="true" />
                      <span translate="no">acme-web</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[9px] text-white/60">
                      {filteredSessions.length} sessions
                      {sessionsExpanded ? (
                        <ChevronUp className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3 w-3" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {sessionsExpanded && (
                    <div className="space-y-2">
                      {filteredSessions.map((sess) => (
                        <div
                          key={sess.id}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#141417] px-3 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#261a45] text-[#c4b1f8]">
                              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-[11px] font-bold text-white">{sess.title}</div>
                              <div className="truncate font-mono text-[9px] text-white/45">{sess.mode}</div>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-mono text-[9px] text-white/45">{sess.status}</span>
                            <Pencil className="h-3 w-3 text-white/45" aria-hidden="true" />
                            <Trash2 className="h-3 w-3 text-rose-400/80" aria-hidden="true" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </m.div>
              )}

              {activeTab === 'settings' && (
                <m.div
                  key="settings"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_CINEMATIC }}
                  className="space-y-3.5 p-4"
                >
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight text-white">Settings</h3>
                    <p translate="no" className="mt-0.5 font-mono text-[9px] text-white/45">
                      Antigravity (agy) • @alexdev • WORKSTATION-01
                    </p>
                  </div>

                  {/* ACCOUNT & CONNECTION */}
                  <div>
                    <div className="mb-1.5 font-mono text-[8.5px] tracking-wider text-white/40 uppercase">
                      ACCOUNT &amp; CONNECTION
                    </div>
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#141417] px-3 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#261a45] text-[#c4b1f8]">
                          <User className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="text-[11px] font-bold text-white">Profile</div>
                          <div translate="no" className="font-mono text-[9px] text-white/45">
                            alexdev • WORKSTATION-01
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-white/40" aria-hidden="true" />
                    </div>
                  </div>

                  {/* ACTIVITY & STATS */}
                  <div>
                    <div className="mb-1.5 font-mono text-[8.5px] tracking-wider text-white/40 uppercase">
                      ACTIVITY &amp; STATS
                    </div>
                    <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/10 bg-[#141417]">
                      {[
                        {
                          icon: Zap,
                          color: 'text-[#c4b1f8] bg-[#261a45]',
                          title: 'Token & Quota Usage',
                          sub: 'Today: 14.2K • Total: 2.18M tok',
                        },
                        {
                          icon: Flame,
                          color: 'text-amber-400 bg-amber-500/15',
                          title: 'Streak',
                          sub: '7 day streak • Best 12d',
                        },
                        {
                          icon: Award,
                          color: 'text-[#c4b1f8] bg-[#261a45]',
                          title: 'Badges',
                          sub: '3 unlocked • Story 9:16',
                        },
                        {
                          icon: Sparkles,
                          color: 'text-fuchsia-300 bg-fuchsia-500/15',
                          title: 'Filum Wrapped 2026',
                          sub: 'Annual prompting & coding progress',
                        },
                      ].map((row) => {
                        const Icon = row.icon;
                        return (
                          <div key={row.title} className="flex items-center justify-between px-3 py-2.5">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${row.color}`}
                              >
                                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-[11px] font-bold text-white">{row.title}</div>
                                <div className="truncate font-mono text-[9px] text-white/45">{row.sub}</div>
                              </div>
                            </div>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/40" aria-hidden="true" />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* APP PREFERENCES */}
                  <div>
                    <div className="mb-1.5 font-mono text-[8.5px] tracking-wider text-white/40 uppercase">
                      APP PREFERENCES
                    </div>
                    <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/10 bg-[#141417]">
                      <div className="flex items-center justify-between px-3 py-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#261a45] text-[#c4b1f8]">
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-white">Reduce Motion</div>
                            <div className="truncate text-[9px] text-white/45">Minimize animations</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={reduceMotionPref}
                          aria-label="Toggle Reduce Motion preview"
                          onClick={() => {
                            setReduceMotionPref((v) => !v);
                            onEvent?.('Updated Reduce Motion preference');
                          }}
                          className={`relative h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                            reduceMotionPref ? 'bg-[#6544b7]' : 'bg-white/15'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                              reduceMotionPref ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between px-3 py-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                            <Vibrate className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-white">Haptic Feedback</div>
                            <div className="truncate text-[9px] text-white/45">
                              {hapticPref ? 'In-app vibration active' : 'All in-app vibration disabled'}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={hapticPref}
                          aria-label="Toggle Haptic Feedback preview"
                          onClick={() => {
                            setHapticPref((v) => !v);
                            onEvent?.('Updated Haptic Feedback preference');
                          }}
                          className={`relative h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                            hapticPref ? 'bg-[#6544b7]' : 'bg-white/15'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                              hapticPref ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* ABOUT */}
                  <div>
                    <div className="mb-1.5 font-mono text-[8.5px] tracking-wider text-white/40 uppercase">
                      ABOUT
                    </div>
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#141417] px-3 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/10 text-white/80">
                          <Info className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="text-[11px] font-bold text-white">About Filum</div>
                          <div className="text-[9px] text-white/45">App info, license &amp; links</div>
                        </div>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-white/40" aria-hidden="true" />
                    </div>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>

          {/* Floating Pill Bottom Capsule (expands whichever tab is active, matching referensi_2.mp4) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center gap-2 px-3">
            <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/12 bg-[#1a1a22]/96 p-1.5 shadow-xl">
              {(
                [
                  {
                    id: 'workspace' as MobileNavTab,
                    label: 'Workspace',
                    aria: 'Open Workspace tab',
                    icon: LayoutGrid,
                    log: 'Synced workspace telemetry & Overview cards',
                  },
                  {
                    id: 'projects' as MobileNavTab,
                    label: 'Projects',
                    aria: 'Open Projects tab',
                    icon: Folder,
                    log: 'Listed 6 local project folders inside workspace',
                  },
                  {
                    id: 'sessions' as MobileNavTab,
                    label: 'Sessions',
                    aria: 'Open Sessions tab',
                    icon: MessageSquare,
                    log: 'Loaded grouped session history for acme-web',
                  },
                  {
                    id: 'settings' as MobileNavTab,
                    label: 'Settings',
                    aria: 'Open Settings tab',
                    icon: Settings,
                    log: 'Checked paired workstation profile & stats',
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTab(item.id, item.log)}
                    aria-label={item.aria}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full transition-all cursor-pointer ${
                      isActive
                        ? 'min-h-[36px] bg-white px-3 py-1.5 text-[11px] font-bold text-black'
                        : 'h-9 w-9 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    <Icon className={isActive ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
                    {isActive && <span>{item.label}</span>}
                  </button>
                );
              })}
            </div>

            {/* Android Gesture Pill */}
            <span className="h-1 w-20 rounded-full bg-white/35" aria-hidden="true" />
          </div>
          </div>
        </div>
      </div>
    </div>
  );
});

FilumMobilePhone.displayName = 'FilumMobilePhone';
