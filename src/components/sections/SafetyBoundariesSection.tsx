import React from 'react';
import { m } from 'motion/react';
import { FolderLock, KeyRound, ShieldAlert } from 'lucide-react';
import { SectionEyebrow } from '../ui/Primitives';
import { EASE_CINEMATIC, REVEAL_VIEWPORT, SweepReveal } from '../ui/MotionPrimitives';

const BOUNDARIES = [
  {
    icon: FolderLock,
    tag: 'FOLDER ISOLATION',
    title: 'Workspace Folder Lock',
    body: 'Filum only reads inside the workspace directory you choose on Windows. System folders and paths outside your configured root are refused.',
    proof: [
      { label: 'Allowed', value: 'C:\\Users\\alex\\projects\\*' },
      { label: 'Blocked', value: '~/.ssh · Windows system paths' },
    ],
  },
  {
    icon: ShieldAlert,
    tag: 'SECRET CHECK',
    title: 'Pre-Push Secret Guard',
    body: 'Before committing or pushing to GitHub, staged files are checked for sensitive files and oversized binaries so secrets stay off remote branches.',
    proof: [
      { label: 'Flagged', value: '.env* · *.pem · *.key · credentials.json' },
      { label: 'Action', value: 'Warns before push executes' },
    ],
  },
  {
    icon: KeyRound,
    tag: 'GITHUB IDENTITY',
    title: 'Your Own GitHub Account',
    body: 'Pairing is tied directly to your own GitHub identity. Your code stays on your computer with no third-party cloud workspace storing repositories.',
    proof: [
      { label: 'Owner', value: '@alexdev · Matched identity' },
      { label: 'Storage', value: 'Your Windows disk · Local-first & private' },
    ],
  },
];

export const SafetyBoundariesSection: React.FC = () => {
  return (
    <section id="safety" className="relative z-10 mx-auto max-w-6xl px-6 py-20 md:py-28">
      <div className="mb-12 max-w-xl">
        <SweepReveal direction="left" duration={0.7}>
          <SectionEyebrow label="Local Safety" tag="On Your Machine" />
        </SweepReveal>

        <h2 className="mt-5 text-3xl font-semibold tracking-tight leading-[1.04] text-white md:text-5xl">
          <SweepReveal direction="left" delay={0.08} duration={0.82}>
            Stays on your
          </SweepReveal>
          <SweepReveal direction="left" delay={0.18} duration={0.86}>
            own computer.
          </SweepReveal>
        </h2>

        <SweepReveal direction="up" delay={0.28} duration={0.76} className="mt-5 max-w-md">
          <p className="text-sm leading-relaxed text-white/60 sm:text-base">
            Three straightforward boundaries built into the local host so you stay in control of every file and push.
          </p>
        </SweepReveal>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {BOUNDARIES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <m.article
              key={item.title}
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 0.78, delay: idx * 0.1, ease: EASE_CINEMATIC }}
              className="liquid-glass flex flex-col justify-between rounded-[28px] p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#261a45] text-[#c4b1f8]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[10px] tracking-wider text-white/40 uppercase">
                    {item.tag}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold tracking-tight text-white">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/62">{item.body}</p>
              </div>

              <div className="mt-6 space-y-2 rounded-2xl border border-white/[0.08] bg-[#0d0c12]/80 p-3.5 font-mono text-[10.5px]">
                {item.proof.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-3">
                    <span className="shrink-0 text-white/40">{row.label}</span>
                    <span translate="no" className="truncate text-right text-white/80">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </m.article>
          );
        })}
      </div>
    </section>
  );
};

export default SafetyBoundariesSection;
