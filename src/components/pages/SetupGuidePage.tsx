import React, { useState } from 'react';
import { m } from 'motion/react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Download,
  Smartphone,
} from 'lucide-react';
import {
  ANDROID_DOWNLOAD_URL,
  FilumActionButton,
  FilumBrandLockup,
  RELEASES_PAGE_URL,
  WINDOWS_DOWNLOAD_URL,
} from '../ui/Primitives';
import { EASE_CINEMATIC, MagneticButton } from '../ui/MotionPrimitives';

interface SetupGuidePageProps {
  onBackHome: () => void;
}

interface GuideStep {
  number: number;
  title: string;
  body: React.ReactNode;
  action?: {
    label: string;
    href: string;
    download: string;
    icon: 'download' | 'android';
  };
}

const WINDOWS_STEPS: GuideStep[] = [
  {
    number: 1,
    title: 'Download Filum-Setup.exe',
    body: (
      <>
        Download the standalone Windows installer. It includes everything the local host needs—no separate runtime and
        no administrator privileges required.
      </>
    ),
    action: {
      label: 'Download Filum-Setup.exe',
      href: WINDOWS_DOWNLOAD_URL,
      download: 'Filum-Setup.exe',
      icon: 'download',
    },
  },
  {
    number: 2,
    title: 'Run the Filum PC Host Installer',
    body: (
      <>
        Double-click{' '}
        <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
          Filum-Setup.exe
        </code>
        . Choose whether to keep{' '}
        <span className="text-white/90">Create Start Menu shortcut (Filum)</span> and{' '}
        <span className="text-white/90">Start Filum automatically with Windows</span> checked, then click{' '}
        <span className="text-white/90">Install Filum</span>.
      </>
    ),
  },
  {
    number: 3,
    title: 'Verify GitHub & Pick Your Workspace Folder',
    body: (
      <>
        Launch Filum from the Start Menu or system tray and complete first-time setup: sign in with your GitHub account
        and select the single project folder on your PC (for example{' '}
        <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
          C:\Users\alex\projects
        </code>
        ) that Filum is allowed to read.
      </>
    ),
  },
  {
    number: 4,
    title: 'Check Your Local Coding CLI',
    body: (
      <>
        Make sure <span className="text-white/90">Antigravity CLI (agy)</span> or{' '}
        <span className="text-white/90">OpenCode</span> is already installed and signed in on your Windows machine.
        Filum detects available providers and models automatically on startup.
      </>
    ),
  },
  {
    number: 5,
    title: 'Install Filum.apk on Android & Pair',
    body: (
      <>
        Install{' '}
        <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
          Filum.apk
        </code>{' '}
        on your Android device and sign in with the exact same GitHub account. Your phone connects directly to your
        running Windows host.
      </>
    ),
    action: {
      label: 'Download Filum.apk',
      href: ANDROID_DOWNLOAD_URL,
      download: 'Filum.apk',
      icon: 'android',
    },
  },
];

const TRAY_STEPS: GuideStep[] = [
  {
    number: 1,
    title: 'Manage From the Windows System Tray',
    body: (
      <>
        Once installed, Filum runs quietly in your Windows notification area. Click the tray icon anytime to inspect
        status, restart, or open logs.
      </>
    ),
  },
  {
    number: 2,
    title: 'Cut Remote Access Immediately',
    body: (
      <>
        Click <span className="text-white/90">Stop</span> in the system tray popup (or press{' '}
        <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white/90">Ctrl+C</kbd> in
        terminal mode) to disconnect your phone right away.
      </>
    ),
  },
  {
    number: 3,
    title: 'Clean Uninstall Anytime',
    body: (
      <>
        Open Windows <span className="text-white/90">Installed Apps</span> (Add or Remove Programs) and uninstall{' '}
        <span className="text-white/90">Filum PC Host</span> to cleanly remove app files, shortcuts, and auto-start
        entries.
      </>
    ),
  },
];

const FAQ_ITEMS = [
  {
    q: 'Windows SmartScreen popped up when I opened Filum-Setup.exe. Is that expected?',
    a: 'Yes. Open-source executables without a paid EV code-signing certificate commonly trigger SmartScreen on first run. Click "More info" then "Run anyway" if you downloaded Filum-Setup.exe directly from our official GitHub Releases.',
  },
  {
    q: 'Do I need to install Node.js separately?',
    a: 'No. Filum-Setup.exe bundles its own portable runtime inside your local user folder, so you do not need to install or maintain Node.js manually.',
  },
  {
    q: 'Can Filum browse files outside the workspace folder I picked?',
    a: 'No. Filum locks file access strictly inside your configured workspace directory and refuses paths outside that root.',
  },
  {
    q: 'Does Filum keep working if my Windows PC is turned off or asleep?',
    a: 'No. Because all code and AI CLI execution stay strictly on your own computer, your Windows host must be powered on and awake while you connect from Android.',
  },
];

export const SetupGuidePage: React.FC<SetupGuidePageProps> = ({ onBackHome }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="relative z-10 min-h-screen pb-24">
      {/* Sticky Minimal Guide Navbar */}
      <header className="sticky top-0 z-40 h-[72px] w-full border-b border-white/[0.06] bg-[#0f0f0f]/82 backdrop-blur-md">
        <nav
          aria-label="Guide navigation"
          className="mx-auto grid h-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center px-6"
        >
          <div className="flex items-center justify-start">
            <a
              href="/"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onBackHome();
                }
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-[#6544b7] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </a>
          </div>

          <a
            href="/"
            aria-label="Filum home"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onBackHome();
              }
            }}
            className="inline-flex items-center justify-center rounded-md py-1"
          >
            <FilumBrandLockup phase="ready" skipIntro />
          </a>

          <div className="flex items-center justify-end">
            <div className="hidden sm:block">
              <MagneticButton strength={0.24} maxOffset={8}>
                <FilumActionButton
                  label="Get .exe"
                  href={WINDOWS_DOWNLOAD_URL}
                  download="Filum-Setup.exe"
                  icon="download"
                  compact
                />
              </MagneticButton>
            </div>
          </div>
        </nav>
      </header>

      <main id="main-content" className="mx-auto max-w-3xl px-6 pt-14 md:pt-20">
        {/* Centered Header Block matching reference screenshot */}
        <m.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_CINEMATIC }}
          className="text-center"
        >
          <span className="text-sm font-medium tracking-wide text-[#a98ef5]">Setup Guide</span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-6xl">
            How to set up Filum
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/60 sm:text-base">
            Set up the Windows PC Host in a few steps, pair your Android companion, or check quick answers below.
          </p>
        </m.div>

        {/* Section 1: Set up Windows Daemon [WINDOWS] */}
        <section className="mt-16" aria-labelledby="guide-windows-heading">
          <div className="mb-5 flex items-center gap-3">
            <h2 id="guide-windows-heading" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Set up Desktop Daemon
            </h2>
            <span className="rounded-full bg-gradient-to-r from-[#6544b7] to-[#8764df] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
              Windows
            </span>
          </div>

          <div className="space-y-3.5">
            {WINDOWS_STEPS.map((step, idx) => (
              <m.article
                key={step.number}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06 * idx, ease: EASE_CINEMATIC }}
                className="liquid-glass rounded-2xl p-5 sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#6544b7] font-mono text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(101,68,183,0.7)]">
                    {step.number}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold tracking-tight text-white">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/62">{step.body}</p>

                    {step.action && (
                      <div className="mt-4">
                        <MagneticButton strength={0.22} maxOffset={8}>
                          <a
                            href={step.action.href}
                            download={step.action.download}
                            className="group inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition-all hover:bg-white/92 hover:shadow-[0_10px_24px_-8px_rgba(101,68,183,0.55)]"
                          >
                            {step.action.icon === 'download' ? (
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{step.action.label}</span>
                            <ChevronRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-[1.5px]"
                              aria-hidden="true"
                            />
                          </a>
                        </MagneticButton>
                      </div>
                    )}
                  </div>
                </div>
              </m.article>
            ))}
          </div>
        </section>

        {/* Section 2: Daily Control & Uninstall [SYSTEM TRAY] */}
        <section className="mt-14" aria-labelledby="guide-tray-heading">
          <div className="mb-5 flex items-center gap-3">
            <h2 id="guide-tray-heading" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Control &amp; Uninstall
            </h2>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white/75 uppercase">
              System Tray
            </span>
          </div>

          <div className="space-y-3.5">
            {TRAY_STEPS.map((step) => (
              <article key={step.number} className="liquid-glass rounded-2xl p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3b286b] font-mono text-xs font-bold text-[#e2d7ff]">
                    {step.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold tracking-tight text-white">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/62">{step.body}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 3: Quick Answers FAQ */}
        <section className="mt-14" aria-labelledby="guide-faq-heading">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 id="guide-faq-heading" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Quick Answers
            </h2>
            <a
              href={RELEASES_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-white/55 transition-colors hover:text-white"
            >
              <span>Release notes</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="liquid-glass rounded-2xl">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-white/50 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#c4b1f8]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-white/62">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Minimal Footer */}
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-white/45">
          <span>© 2026 Filum · Open-Source MIT License</span>
          <a
            href="/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onBackHome();
              }
            }}
            className="text-white/65 transition-colors hover:text-white"
          >
            ← Back to landing page
          </a>
        </footer>
      </main>
    </div>
  );
};

export default SetupGuidePage;
