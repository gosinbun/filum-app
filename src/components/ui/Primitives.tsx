import React from 'react';
import { ChevronRight, Download, Smartphone } from 'lucide-react';
import { m } from 'motion/react';
import { EASE_CINEMATIC } from './MotionPrimitives';

export type IntroPhase = 'pop' | 'reveal' | 'dock' | 'ready';

export const RELEASES_PAGE_URL = 'https://github.com/gosinbun/filum-app/releases';
export const WINDOWS_DOWNLOAD_URL =
  'https://github.com/gosinbun/filum-app/releases/latest/download/Filum-Setup.exe';
export const ANDROID_DOWNLOAD_URL =
  'https://github.com/gosinbun/filum-app/releases/latest/download/Filum.apk';
export const INSTALL_SCRIPT_FALLBACK_URL =
  'https://raw.githubusercontent.com/gosinbun/filum-app/main/public/install.ps1';

/**
 * Resolves the live `install.ps1` URL:
 * - On any deployed non-local origin (Vercel or custom domain), returns `${origin}/install.ps1`.
 * - On localhost / dev preview / SSR, falls back to the official GitHub Raw script URL so copied commands always work.
 */
export function getInstallScriptUrl(): string {
  if (typeof window !== 'undefined') {
    const { protocol, hostname, origin } = window.location;
    const isLocalHost =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '::1' ||
      hostname.endsWith('.local');
    if ((protocol === 'https:' || protocol === 'http:') && !isLocalHost && origin && origin !== 'null') {
      return `${origin}/install.ps1`;
    }
  }
  return INSTALL_SCRIPT_FALLBACK_URL;
}

export function getWindowsTerminalCommands() {
  const scriptUrl = getInstallScriptUrl();
  return {
    scriptUrl,
    cmd: `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm ${scriptUrl} | iex"`,
    rawCmd: `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm ${INSTALL_SCRIPT_FALLBACK_URL} | iex"`,
  };
}

/** Official Filum Twin-Wave Monolith mark (assets/brand/filum-symbol.svg) */
export const FilumLogoMark: React.FC<{ className?: string; tight?: boolean }> = ({
  className = 'w-8 h-8',
  tight = false,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox={tight ? '24 24 208 208' : '0 0 256 256'}
    fill="currentColor"
    className={`text-white ${className}`}
    role="img"
    aria-label="Filum logo"
  >
    <path d="M 63.0 232.0 A 39.0 39.0 0 0 1 24.0 193.0 V 68.0 A 44.0 44.0 0 0 1 68.0 24.0 H 188.0 A 44.0 44.0 0 0 1 232.0 68.0 V 188.0 A 44.0 44.0 0 0 1 188.0 232.0 H 154.0 V 161.0 A 9.0 9.0 0 0 1 163.0 152.0 H 165.0 A 17.0 17.0 0 0 0 165.0 118.0 H 162.0 A 42.0 42.0 0 0 0 120.0 160.0 V 232.0 H 97.0 V 106.0 A 13.0 13.0 0 0 1 110.0 93.0 H 183.0 A 17.0 17.0 0 0 0 183.0 59.0 H 110.0 A 47.0 47.0 0 0 0 63.0 106.0 Z" />
  </svg>
);

/** Official Filum geometric vector wordmark (assets/brand/filum-horizontal-white.svg) */
export const FilumWordmark: React.FC<{ className?: string }> = ({ className = 'h-[21px] w-[60px]' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="264 51 432 157"
    fill="currentColor"
    className={`overflow-visible text-white ${className}`}
    aria-hidden="true"
  >
    <path d="M 278 206 V 124 H 266 V 102 H 278 V 90 A 36 36 0 0 1 314 54 H 332 V 78 H 316 A 12 12 0 0 0 304 90 V 102 H 326 V 124 H 304 V 206 Z M 348 102 H 374 V 206 H 348 Z M 400 54 H 426 V 206 H 400 Z M 452 102 H 478 V 164 A 18 18 0 0 0 514 164 V 102 H 540 V 164 A 44 44 0 0 1 452 164 Z M 564 206 V 140 A 40 40 0 0 1 628 108 A 40 40 0 0 1 692 140 V 206 H 666 V 140 A 13 13 0 0 0 640 140 V 206 H 616 V 140 A 13 13 0 0 0 590 140 V 206 Z M 361 53 A 15 15 0 1 1 361 83 A 15 15 0 1 1 361 53 Z" />
  </svg>
);

interface FilumBrandLockupProps {
  phase: IntroPhase;
  skipIntro?: boolean;
}

/**
 * Animated horizontal lockup matching assets/brand/filum-horizontal-white.svg proportions:
 * - Symbol (28px) + gap (6px) + Wordmark (60px) = 94px total width
 * - During 'pop', symbol shifts +33px so it sits dead-center while popping in.
 * - During 'reveal', symbol glides left to x=0 while wordmark wipes cleanly out with generous
 *   negative clipPath margin so GPU scaling never clips the final stroke of 'm'.
 */
export const FilumBrandLockup: React.FC<FilumBrandLockupProps> = ({ phase, skipIntro = false }) => {
  const showWordmark = phase !== 'pop';

  return (
    <span className="relative inline-flex items-center gap-[6px] select-none" aria-label="Filum">
      <m.span
        initial={skipIntro ? { x: 0, scale: 1, opacity: 1 } : { x: 33, scale: 0.52, opacity: 0 }}
        animate={{
          x: showWordmark ? 0 : 33,
          scale: 1,
          opacity: 1,
        }}
        transition={
          skipIntro
            ? { duration: 0 }
            : phase === 'pop'
              ? { duration: 0.56, ease: EASE_CINEMATIC }
              : { duration: 0.68, ease: EASE_CINEMATIC }
        }
        className="inline-flex shrink-0 items-center justify-center"
      >
        <FilumLogoMark tight className="h-7 w-7" />
      </m.span>

      <m.span
        initial={
          skipIntro
            ? { opacity: 1, x: 0, clipPath: 'inset(-15% -12% -15% -6%)' }
            : { opacity: 0, x: -16, clipPath: 'inset(-15% 100% -15% -6%)' }
        }
        animate={
          showWordmark
            ? { opacity: 1, x: 0, clipPath: 'inset(-15% -12% -15% -6%)' }
            : { opacity: 0, x: -16, clipPath: 'inset(-15% 100% -15% -6%)' }
        }
        transition={
          skipIntro
            ? { duration: 0 }
            : { duration: 0.62, delay: phase === 'reveal' ? 0.04 : 0, ease: EASE_CINEMATIC }
        }
        className="inline-flex shrink-0 items-center overflow-visible pr-0.5"
      >
        <FilumWordmark className="h-[21px] w-[60px]" />
      </m.span>
    </span>
  );
};

export const AndroidMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <Smartphone className={className} aria-hidden="true" />
);

interface FilumActionButtonProps {
  label?: string;
  stepLabel?: string;
  href?: string;
  download?: string | boolean;
  full?: boolean;
  compact?: boolean;
  variant?: 'primary' | 'glass';
  icon?: 'android' | 'download';
  onClick?: () => void;
}

export const FilumActionButton: React.FC<FilumActionButtonProps> = ({
  label = 'Get Android (.apk)',
  stepLabel,
  href = '#setup',
  download,
  full = false,
  compact = false,
  variant = 'primary',
  icon = 'android',
  onClick,
}) => {
  const padding = compact ? 'px-4 py-2 text-xs' : 'px-5 py-3 text-sm';
  const surfaceClasses =
    variant === 'glass'
      ? 'border border-white/15 bg-white/[0.06] text-white hover:border-[#6544b7]/75 hover:bg-[#261a45]/65'
      : 'bg-white text-black hover:bg-white/92 hover:shadow-[0_10px_28px_-8px_rgba(101,68,183,0.55)]';

  const classes = `group inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all active:scale-[0.98] cursor-pointer ${padding} ${surfaceClasses} ${
    full ? 'w-full' : ''
  }`;

  const iconSize = compact ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const badgeClasses =
    variant === 'glass'
      ? 'rounded-full bg-[#3b286b]/90 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-tight text-white'
      : 'rounded-full bg-[#261a45] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-tight text-white';

  const content = (
    <>
      {stepLabel && <span className={badgeClasses}>{stepLabel}</span>}
      {icon === 'download' ? (
        <Download
          className={`${iconSize} ${variant === 'glass' ? 'text-[#c4b1f8]' : ''}`}
          aria-hidden="true"
        />
      ) : (
        <AndroidMark className={iconSize} />
      )}
      <span>{label}</span>
      <ChevronRight
        className={`${iconSize} transition-transform group-hover:translate-x-[1.5px]`}
        aria-hidden="true"
      />
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    );
  }

  const isExternal = href.startsWith('http') && !download;
  return (
    <a
      href={href}
      download={download === true ? '' : download || undefined}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className={classes}
    >
      {content}
    </a>
  );
};

interface SectionEyebrowProps {
  label: string;
  tag?: string;
}

export const SectionEyebrow: React.FC<SectionEyebrowProps> = ({ label, tag }) => (
  <div className="inline-flex items-center gap-2.5 text-xs font-medium text-white/80">
    <span className="h-1.5 w-1.5 rounded-full bg-[#9b7ce8]" aria-hidden="true" />
    <span>{label}</span>
    {tag && (
      <span className="rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-0.5 text-white/55">
        {tag}
      </span>
    )}
  </div>
);
