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
import {
  InlineCopyButton,
  SingleCommandRow,
  WindowsInstallCommandBox,
} from '../ui/TerminalCommandBox';
import { EASE_CINEMATIC, MagneticButton } from '../ui/MotionPrimitives';

interface SetupGuidePageProps {
  onBackHome: () => void;
}

const CLI_REFERENCE = [
  {
    command: 'filum setup',
    description: 'Pair GitHub and choose your workspace folder.',
  },
  {
    command: 'filum start',
    description: 'Run the daemon interactively in the terminal.',
  },
  {
    command: 'filum status',
    description: 'Check host status, workspace path, and detected CLIs.',
  },
  {
    command: 'filum tray',
    description: 'Open or restore the Windows System Tray icon.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Windows SmartScreen appeared when opening Filum-Setup.exe?',
    a: 'Open-source executables without a paid code-signing certificate trigger SmartScreen on first run. Click "More info" then "Run anyway".',
  },
  {
    q: 'How do I update or uninstall Filum?',
    a: 'Update from the Windows System Tray or re-run the CMD install command. To uninstall, remove "Filum PC Host" in Windows Installed Apps.',
  },
  {
    q: 'Does my Windows PC need to stay on?',
    a: 'Yes. Because your code and AI CLI run directly on your computer, your PC needs to be powered on and awake while you connect from Android.',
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
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-[#6544b7] hover:text-white sm:gap-2 sm:px-3.5"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Home</span>
              <span className="hidden sm:inline">Back to Home</span>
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
        {/* Centered Header Block */}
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
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/60 sm:text-base">
            Install Filum on Windows and Android in three simple steps.
          </p>
        </m.div>

        {/* Section 1: 3-Step Quick Setup */}
        <section className="mt-14" aria-labelledby="guide-steps-heading">
          <div className="mb-5 flex items-center gap-3">
            <h2 id="guide-steps-heading" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Quick Setup
            </h2>
            <span className="rounded-full bg-gradient-to-r from-[#6544b7] to-[#8764df] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
              Windows + Android
            </span>
          </div>

          <div className="space-y-3.5">
            {/* Step 1: Install on Windows (CMD or .exe) */}
            <m.article
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0, ease: EASE_CINEMATIC }}
              className="liquid-glass rounded-2xl p-4 sm:p-6"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                <div className="flex items-center gap-3 sm:block">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6544b7] font-mono text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(101,68,183,0.7)] sm:mt-0.5 sm:h-8 sm:w-8">
                    1
                  </span>
                  <h3 className="text-base font-semibold tracking-tight text-white sm:hidden">
                    Install Filum on Windows
                  </h3>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="hidden text-base font-semibold tracking-tight text-white sm:block">
                    Install Filum on Windows
                  </h3>
                  <p className="text-sm leading-relaxed text-white/62 sm:mt-1.5">
                    Open <span className="text-white/90">Command Prompt (CMD)</span> and run the one-line command below,
                    or download{' '}
                    <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
                      Filum-Setup.exe
                    </code>{' '}
                    directly.
                  </p>

                  <div className="mt-4">
                    <WindowsInstallCommandBox />
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-3">
                    <MagneticButton strength={0.22} maxOffset={8}>
                      <a
                        href={WINDOWS_DOWNLOAD_URL}
                        download="Filum-Setup.exe"
                        className="group inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition-all hover:bg-white/92 hover:shadow-[0_10px_24px_-8px_rgba(101,68,183,0.55)]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download Filum-Setup.exe</span>
                        <ChevronRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-[1.5px]"
                          aria-hidden="true"
                        />
                      </a>
                    </MagneticButton>
                    <span className="text-xs text-white/45">Standalone installer · bundles runtime</span>
                  </div>
                </div>
              </div>
            </m.article>

            {/* Step 2: Run filum setup */}
            <m.article
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.06, ease: EASE_CINEMATIC }}
              className="liquid-glass rounded-2xl p-4 sm:p-6"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                <div className="flex items-center gap-3 sm:block">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6544b7] font-mono text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(101,68,183,0.7)] sm:mt-0.5 sm:h-8 sm:w-8">
                    2
                  </span>
                  <h3 className="text-base font-semibold tracking-tight text-white sm:hidden">
                    Pair GitHub &amp; Pick Workspace
                  </h3>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="hidden text-base font-semibold tracking-tight text-white sm:block">
                    Pair GitHub &amp; Pick Workspace
                  </h3>
                  <p className="text-sm leading-relaxed text-white/62 sm:mt-1.5">
                    Run{' '}
                    <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
                      filum setup
                    </code>{' '}
                    in CMD to sign in with GitHub and choose your project folder (e.g.{' '}
                    <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
                      C:\Users\user1\projects
                    </code>
                    ). Make sure <span className="text-white/90">Antigravity (agy)</span> or{' '}
                    <span className="text-white/90">OpenCode</span> is already installed on your PC.
                  </p>

                  <div className="mt-4">
                    <SingleCommandRow command="filum setup" />
                  </div>
                </div>
              </div>
            </m.article>

            {/* Step 3: Install Android APK */}
            <m.article
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.12, ease: EASE_CINEMATIC }}
              className="liquid-glass rounded-2xl p-4 sm:p-6"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                <div className="flex items-center gap-3 sm:block">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6544b7] font-mono text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(101,68,183,0.7)] sm:mt-0.5 sm:h-8 sm:w-8">
                    3
                  </span>
                  <h3 className="text-base font-semibold tracking-tight text-white sm:hidden">
                    Install Filum.apk on Android
                  </h3>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="hidden text-base font-semibold tracking-tight text-white sm:block">
                    Install Filum.apk on Android
                  </h3>
                  <p className="text-sm leading-relaxed text-white/62 sm:mt-1.5">
                    Install{' '}
                    <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
                      Filum.apk
                    </code>{' '}
                    on your Android phone and sign in with the exact same GitHub account to connect directly to your PC.
                  </p>

                  <div className="mt-4">
                    <MagneticButton strength={0.22} maxOffset={8}>
                      <a
                        href={ANDROID_DOWNLOAD_URL}
                        download="Filum.apk"
                        className="group inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition-all hover:bg-white/92 hover:shadow-[0_10px_24px_-8px_rgba(101,68,183,0.55)]"
                      >
                        <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download Filum.apk</span>
                        <ChevronRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-[1.5px]"
                          aria-hidden="true"
                        />
                      </a>
                    </MagneticButton>
                  </div>
                </div>
              </div>
            </m.article>
          </div>
        </section>

        {/* Section 2: Compact CLI Commands */}
        <section className="mt-12" aria-labelledby="guide-cli-heading">
          <div className="mb-4 flex items-center gap-3">
            <h2 id="guide-cli-heading" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              CLI Commands
            </h2>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white/75 uppercase">
              CMD
            </span>
          </div>

          <div className="liquid-glass divide-y divide-white/[0.07] overflow-hidden rounded-2xl">
            {CLI_REFERENCE.map((item) => (
              <div
                key={item.command}
                className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <code translate="no" className="font-mono text-sm font-semibold text-[#c4b1f8]">
                    {item.command}
                  </code>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/60 sm:text-sm">{item.description}</p>
                </div>
                <InlineCopyButton text={item.command} compact />
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Short FAQ */}
        <section className="mt-12" aria-labelledby="guide-faq-heading">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="guide-faq-heading" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              FAQ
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
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-white/45">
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
