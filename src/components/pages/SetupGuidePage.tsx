import React, { useMemo, useState } from 'react';
import { m } from 'motion/react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Download,
  SlidersHorizontal,
  Smartphone,
  Terminal,
} from 'lucide-react';
import {
  ANDROID_DOWNLOAD_URL,
  FilumActionButton,
  FilumBrandLockup,
  getWindowsTerminalCommands,
  INSTALL_SCRIPT_FALLBACK_URL,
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

type InstallMethodTab = 'terminal' | 'installer';

interface GuideStep {
  number: number;
  title: string;
  body: React.ReactNode;
  command?: string;
  showTerminalInstaller?: boolean;
  action?: {
    label: string;
    href: string;
    download: string;
    icon: 'download' | 'android';
  };
}

const TERMINAL_STEPS: GuideStep[] = [
  {
    number: 1,
    title: 'Run the Windows One-Line Installer',
    body: (
      <>
        Open <span className="text-white/90">PowerShell</span> (or Command Prompt) on Windows and run the command below.
        It resolves the latest release from GitHub, installs silently into{' '}
        <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
          %LOCALAPPDATA%\Programs\Filum
        </code>{' '}
        with no administrator prompt, updates{' '}
        <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
          PATH
        </code>{' '}
        immediately in the same terminal, and starts the tray icon.
      </>
    ),
    showTerminalInstaller: true,
  },
  {
    number: 2,
    title: 'Run the Guided Setup Wizard',
    body: (
      <>
        Right inside the exact same terminal window—no restart needed—run the setup wizard to sign in with your GitHub
        account and choose the single workspace directory (for example{' '}
        <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
          C:\Users\alex\projects
        </code>
        ) that Filum is allowed to read.
      </>
    ),
    command: 'filum setup',
  },
  {
    number: 3,
    title: 'Verify Your Local Coding CLI',
    body: (
      <>
        Make sure <span className="text-white/90">Antigravity CLI (agy)</span> or{' '}
        <span className="text-white/90">OpenCode</span> is already installed and signed in on your Windows PC. Run the
        status command anytime to confirm detected providers and models.
      </>
    ),
    command: 'filum status',
  },
  {
    number: 4,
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

const WINDOWS_EXE_STEPS: GuideStep[] = [
  {
    number: 1,
    title: 'Download Filum-Setup.exe',
    body: (
      <>
        Download the standalone Windows installer. It bundles everything the local host needs—no separate Node.js runtime
        and no administrator privileges required. For scripted deployments,{' '}
        <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
          Filum-Setup.exe
        </code>{' '}
        also supports{' '}
        <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/90">
          --silent --no-ui --no-autostart --no-launch
        </code>
        .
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

const ENV_FLAGS = [
  {
    variable: '$env:FILUM_VERSION = "v1.0.1"',
    description: 'Pin installation to a specific GitHub Release tag instead of latest.',
  },
  {
    variable: '$env:FILUM_NO_AUTOSTART = "1"',
    description: 'Skip registering Filum to launch automatically when Windows starts.',
  },
  {
    variable: '$env:FILUM_NO_LAUNCH = "1"',
    description: 'Install silently without starting FilumTray.exe right after setup finishes.',
  },
];

const CLI_REFERENCE = [
  {
    command: 'filum setup',
    description: 'Open the guided setup wizard to pair GitHub or change your workspace root.',
  },
  {
    command: 'filum start',
    description: 'Start the PC Host Daemon interactively in the foreground terminal.',
  },
  {
    command: 'filum status',
    description: 'Display host health, bound port, workspace path, and detected AI coding CLIs.',
  },
  {
    command: 'filum tray',
    description: 'Launch or restore the Filum icon in Windows Hidden Icons (^).',
  },
];

const CONTROL_STEPS: GuideStep[] = [
  {
    number: 1,
    title: 'Manage From the Windows System Tray',
    body: (
      <>
        Once installed, Filum runs quietly in your Windows notification area. Click the tray icon anytime to inspect
        status, restart, check for updates, or open live logs.
      </>
    ),
  },
  {
    number: 2,
    title: 'Upgrade Anytime in One Command',
    body: (
      <>
        Re-run the exact same PowerShell one-liner whenever a new version ships. The script detects your installed
        version, upgrades in place, automatically restarts the daemon if it was online, and removes temporary installer
        files.
      </>
    ),
  },
  {
    number: 3,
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
    number: 4,
    title: 'Clean Uninstall Anytime',
    body: (
      <>
        Open Windows <span className="text-white/90">Installed Apps</span> (Add or Remove Programs) and uninstall{' '}
        <span className="text-white/90">Filum PC Host</span> to cleanly remove app files, shortcuts, PATH entries, and
        auto-start tasks.
      </>
    ),
  },
];

const FAQ_ITEMS = [
  {
    q: 'Does the terminal installer require administrator privileges or Node.js?',
    a: 'No. The script installs strictly inside your local user folder (%LOCALAPPDATA%\\Programs\\Filum) using the bundled standalone runtime, updates PATH for your active PowerShell session right away, and requires neither admin rights nor a separate Node.js installation.',
  },
  {
    q: 'How do I upgrade Filum when a new release comes out?',
    a: 'You can either use Check for Updates in the Windows System Tray or re-run the exact same PowerShell one-liner. The script detects your existing version, pulls the latest Filum-Setup.exe from GitHub Releases, upgrades in place, and restarts the daemon automatically if it was running.',
  },
  {
    q: 'Windows SmartScreen popped up when I opened Filum-Setup.exe. Is that expected?',
    a: 'Yes. Open-source executables without a paid EV code-signing certificate commonly trigger SmartScreen on first run. Click "More info" then "Run anyway" if you downloaded Filum-Setup.exe directly from our official GitHub Releases.',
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
  const [installTab, setInstallTab] = useState<InstallMethodTab>('terminal');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const commands = useMemo(() => getWindowsTerminalCommands(), []);
  const showRawFallback = commands.scriptUrl !== INSTALL_SCRIPT_FALLBACK_URL;
  const activeSteps = installTab === 'terminal' ? TERMINAL_STEPS : WINDOWS_EXE_STEPS;
  const combinedFlagExample = `$env:FILUM_NO_AUTOSTART="1"; ${commands.powershell}`;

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
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
            Install the Windows PC Host via one-line terminal command or standalone{' '}
            <code translate="no" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/85">
              .exe
            </code>{' '}
            installer, pair your Android companion, and manage everything locally.
          </p>
        </m.div>

        {/* Section 1: Set up Desktop Daemon [WINDOWS] with Terminal / .exe Method Switcher */}
        <section className="mt-16" aria-labelledby="guide-windows-heading">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 id="guide-windows-heading" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Set up Desktop Daemon
              </h2>
              <span className="rounded-full bg-gradient-to-r from-[#6544b7] to-[#8764df] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
                Windows
              </span>
            </div>

            {/* Segmented Install Method Toggle */}
            <div
              role="tablist"
              aria-label="Windows installation method"
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#14121d] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={installTab === 'terminal'}
                onClick={() => setInstallTab('terminal')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  installTab === 'terminal'
                    ? 'bg-white text-black shadow-[0_6px_18px_-6px_rgba(255,255,255,0.45)]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Terminal (One-Line)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={installTab === 'installer'}
                onClick={() => setInstallTab('installer')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  installTab === 'installer'
                    ? 'bg-white text-black shadow-[0_6px_18px_-6px_rgba(255,255,255,0.45)]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Installer (.exe)</span>
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            {activeSteps.map((step, idx) => (
              <m.article
                key={`${installTab}-${step.number}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.05 * idx, ease: EASE_CINEMATIC }}
                className="liquid-glass rounded-2xl p-4 sm:p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                  <div className="flex items-center gap-3 sm:block">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6544b7] font-mono text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(101,68,183,0.7)] sm:mt-0.5 sm:h-8 sm:w-8">
                      {step.number}
                    </span>
                    <h3 className="text-base font-semibold tracking-tight text-white sm:hidden">{step.title}</h3>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="hidden text-base font-semibold tracking-tight text-white sm:block">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-white/62 sm:mt-1.5">{step.body}</p>

                    {step.showTerminalInstaller && (
                      <div className="mt-4 space-y-2.5">
                        <WindowsInstallCommandBox />

                        {showRawFallback && (
                          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                            <p className="mb-2 text-[11px] text-white/50">
                              Direct GitHub Raw fallback (useful if your network filters custom domains):
                            </p>
                            <SingleCommandRow command={commands.rawPowerShell} />
                          </div>
                        )}
                      </div>
                    )}

                    {step.command && (
                      <div className="mt-4">
                        <SingleCommandRow command={step.command} />
                      </div>
                    )}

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

            {/* Optional Environment Flags Card (Terminal Installer mode) */}
            {installTab === 'terminal' && (
              <m.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2, ease: EASE_CINEMATIC }}
                className="liquid-glass rounded-2xl p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#6544b7]/45 bg-[#261a45] text-[#c4b1f8]">
                      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold tracking-tight text-white">
                        Optional Installer Environment Variables
                      </h3>
                      <p className="text-xs text-white/50">
                        Set any variable before piping{' '}
                        <code translate="no" className="font-mono text-white/75">
                          install.ps1
                        </code>{' '}
                        into PowerShell.
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-white/60 uppercase">
                    Optional
                  </span>
                </div>

                <div className="mt-4 divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-[#0b0a10]/85">
                  {ENV_FLAGS.map((flag) => (
                    <div
                      key={flag.variable}
                      className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                      <code translate="no" className="shrink-0 font-mono text-xs font-medium text-[#c4b1f8]">
                        {flag.variable}
                      </code>
                      <span className="text-xs leading-relaxed text-white/60 sm:text-right">{flag.description}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3.5">
                  <SingleCommandRow label="Example" command={combinedFlagExample} />
                </div>
              </m.div>
            )}
          </div>
        </section>

        {/* Section 2: CLI Quick Reference [CLI COMMANDS] */}
        <section className="mt-14" aria-labelledby="guide-cli-heading">
          <div className="mb-5 flex items-center gap-3">
            <h2 id="guide-cli-heading" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              CLI Commands
            </h2>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white/75 uppercase">
              Terminal
            </span>
          </div>

          <div className="liquid-glass divide-y divide-white/[0.07] overflow-hidden rounded-2xl">
            {CLI_REFERENCE.map((item) => (
              <div
                key={item.command}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4"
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

        {/* Section 3: Daily Control, Upgrade & Uninstall [SYSTEM TRAY] */}
        <section className="mt-14" aria-labelledby="guide-tray-heading">
          <div className="mb-5 flex items-center gap-3">
            <h2 id="guide-tray-heading" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Control, Upgrade &amp; Uninstall
            </h2>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white/75 uppercase">
              System Tray
            </span>
          </div>

          <div className="space-y-3.5">
            {CONTROL_STEPS.map((step) => (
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

        {/* Section 4: Quick Answers FAQ */}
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
