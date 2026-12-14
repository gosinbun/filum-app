import React from 'react';
import {
  ArrowRight,
  FolderLock,
  GitCommitHorizontal,
  KeyRound,
  ShieldAlert,
} from 'lucide-react';
import { SweepReveal } from '../ui/MotionPrimitives';

interface LocalDeckCard {
  index: string;
  icon: React.FC<{ className?: string }>;
  tag: string;
  title: string;
  statement: string;
  caption: string;
  ruleLabel: string;
  ruleValue: string;
  secondaryRule: string;
}

const LOCAL_DECK: LocalDeckCard[] = [
  {
    index: '01',
    icon: FolderLock,
    tag: 'WORKSPACE',
    title: 'Workspace Folder Lock',
    statement:
      'Filum only reads inside the workspace directory you choose on Windows. System folders and paths outside your configured root are refused.',
    caption: 'Only accesses your selected workspace directory',
    ruleLabel: 'Allowed root',
    ruleValue: 'C:\\Users\\user1\\projects\\*',
    secondaryRule: 'Outside paths & system folders skipped',
  },
  {
    index: '02',
    icon: ShieldAlert,
    tag: 'GIT CHECK',
    title: 'Pre-Push Secret Guard',
    statement:
      'Before committing or pushing to GitHub, staged files are checked for sensitive files and oversized binaries so secrets stay off remote branches.',
    caption: 'Checks staged files before every Git push',
    ruleLabel: 'Checked patterns',
    ruleValue: '.env* · *.pem · *.key · credentials.json',
    secondaryRule: 'Warns before pushing sensitive files',
  },
  {
    index: '03',
    icon: KeyRound,
    tag: 'GITHUB',
    title: 'Your Own GitHub Account',
    statement:
      'Pairing is tied directly to your own GitHub identity. Your code stays on your computer with no third-party cloud workspace storing repositories.',
    caption: 'Paired with @user1 · Repositories stay on your PC',
    ruleLabel: 'Paired account',
    ruleValue: '@user1',
    secondaryRule: 'No third-party cloud workspace',
  },
  {
    index: '04',
    icon: GitCommitHorizontal,
    tag: 'ROLLBACK',
    title: 'Isolated Git Checkpoints',
    statement:
      'Before an AI prompt edits files inside a Git repository, Filum saves an isolated local tree checkpoint so you can roll back cleanly in one tap.',
    caption: 'Pre-prompt tree snapshot for clean 1-tap undo',
    ruleLabel: 'Rollback',
    ruleValue: 'Pre-prompt tree snapshot',
    secondaryRule: '1-tap undo without extra branches',
  },
];

/**
 * Section 4: Local-First Architecture — Sticky Stacked Folder-Tab Card Deck
 * Each full-width card glides smoothly over the previous card while leaving its top header bar
 * stacked cleanly above, then releases the entire stack together into Section 5.
 */
export const SafetyBoundariesSection: React.FC = () => {
  return (
    <section
      id="safety"
      className="relative z-10 mx-auto max-w-6xl scroll-mt-[72px] px-4 py-20 sm:px-6 md:py-28"
    >
      {/* Section Heading */}
      <div className="mb-12 max-w-xl sm:mb-14">
        <h2 className="text-3xl font-semibold tracking-tight leading-[1.04] text-white md:text-5xl">
          <SweepReveal direction="left" delay={0.04} duration={0.82}>
            Stays on your
          </SweepReveal>
          <SweepReveal direction="left" delay={0.14} duration={0.86}>
            own computer.
          </SweepReveal>
        </h2>

        <SweepReveal direction="up" delay={0.24} duration={0.76} className="mt-5 max-w-md">
          <p className="text-sm leading-relaxed text-white/60 sm:text-base">
            Your code, Git history, and terminal sessions remain directly on your Windows machine.
          </p>
        </SweepReveal>
      </div>

      {/* Sticky Stacking Deck Container (zero transform/overflow-hidden ancestors so sticky works seamlessly with Lenis) */}
      <div
        className="relative flex flex-col gap-6 pb-8 sm:gap-8"
        style={
          {
            '--stack-base': 'clamp(78px, 9.5vh, 98px)',
            '--stack-step': 'clamp(52px, 6.8vh, 64px)',
          } as React.CSSProperties
        }
      >
        {LOCAL_DECK.map((item, idx) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              style={{
                top: `calc(var(--stack-base) + ${idx} * var(--stack-step))`,
                zIndex: 11 + idx,
              }}
              className="sticky overflow-hidden rounded-[22px] border border-white/14 bg-[#12101b]/96 shadow-[0_-16px_40px_-14px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md sm:rounded-[26px]"
            >
              {/* Top Specular Violet Rim Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c4b1f8]/35 to-transparent"
              />

              {/* Persistent Top Folder-Tab Header Bar (height locked to --stack-step so stacked tabs sit flush edge-to-edge) */}
              <div
                style={{ height: 'var(--stack-step)' }}
                className="flex items-center justify-between border-b border-white/[0.08] bg-[#161322]/95 px-5 sm:px-8"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#6544b7]/45 bg-[#261a45] text-[#c4b1f8] sm:h-9 sm:w-9 sm:rounded-xl">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="truncate text-base font-semibold tracking-tight text-white sm:text-xl">
                    {item.title}
                  </h3>
                </div>

                <div className="ml-4 flex shrink-0 items-center gap-2.5 font-mono text-[10px] tracking-wider uppercase sm:text-[11px]">
                  <span className="hidden text-white/45 sm:inline">{item.tag}</span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[#c4b1f8] tabular-nums">
                    {item.index}
                  </span>
                </div>
              </div>

              {/* Balanced 2-Column Body (both left rule box & right statement vertically centered) */}
              <div className="grid min-h-[clamp(240px,38vh,340px)] grid-cols-1 gap-8 p-6 sm:p-8 md:grid-cols-12 md:gap-10 md:p-10">
                {/* Left Column: Vertically Centered Rule Proof Box */}
                <div className="order-2 flex flex-col justify-center md:order-1 md:col-span-5">
                  <div className="rounded-2xl border border-white/[0.08] bg-[#0b0a10]/85 p-4 font-mono text-[11px]">
                    <div className="flex items-center gap-1.5 text-[10px] tracking-wider text-[#c4b1f8] uppercase">
                      <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{item.ruleLabel}</span>
                    </div>
                    <div translate="no" className="mt-1.5 truncate font-medium text-white/90">
                      {item.ruleValue}
                    </div>
                    <div className="mt-1 text-[10.5px] text-white/45">{item.secondaryRule}</div>
                  </div>
                </div>

                {/* Right Column: Prominent Editorial Statement + Subtle Caption Below */}
                <div className="order-1 flex flex-col justify-center md:order-2 md:col-span-7">
                  <div
                    aria-hidden="true"
                    className="mb-3 font-mono text-2xl leading-none font-bold text-[#9b7ce8] select-none sm:mb-4 sm:text-3xl"
                  >
                    &ldquo;
                  </div>

                  <p className="text-lg font-medium tracking-tight leading-[1.36] text-white sm:text-2xl lg:text-[1.65rem]">
                    {item.statement}
                  </p>

                  <p className="mt-6 text-xs text-white/45 sm:mt-8 sm:text-sm">{item.caption}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default SafetyBoundariesSection;
