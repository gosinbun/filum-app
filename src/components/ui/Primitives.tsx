import React, { useEffect, useState } from 'react';
import { Check, ChevronRight, Copy, Smartphone, Terminal } from 'lucide-react';
import { motion } from 'motion/react';
import { EASE_CINEMATIC } from './MotionPrimitives';

export type IntroPhase = 'pop' | 'reveal' | 'dock' | 'ready';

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
export const FilumWordmark: React.FC<{ className?: string }> = ({ className = 'h-[21px] w-[58.5px]' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="266 53 426 153"
    fill="currentColor"
    className={`text-white ${className}`}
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
 * - Symbol (28px) + gap (6px) + Wordmark (58.5px) = 92.5px total width
 * - During 'pop', symbol shifts +32.25px so it sits dead-center while popping in.
 * - During 'reveal', symbol glides left to x=0 while wordmark wipes cleanly out to its right.
 */
export const FilumBrandLockup: React.FC<FilumBrandLockupProps> = ({ phase, skipIntro = false }) => {
  const showWordmark = phase !== 'pop';

  return (
    <span className="relative inline-flex items-center gap-[6px] select-none" aria-label="Filum">
      <motion.span
        initial={skipIntro ? { x: 0, scale: 1, opacity: 1 } : { x: 32.25, scale: 0.52, opacity: 0 }}
        animate={{
          x: showWordmark ? 0 : 32.25,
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
      </motion.span>

      <motion.span
        initial={
          skipIntro
            ? { opacity: 1, x: 0, clipPath: 'inset(-8% 0% -8% 0%)' }
            : { opacity: 0, x: -16, clipPath: 'inset(-8% 100% -8% 0%)' }
        }
        animate={
          showWordmark
            ? { opacity: 1, x: 0, clipPath: 'inset(-8% 0% -8% 0%)' }
            : { opacity: 0, x: -16, clipPath: 'inset(-8% 100% -8% 0%)' }
        }
        transition={
          skipIntro
            ? { duration: 0 }
            : { duration: 0.68, delay: phase === 'reveal' ? 0.04 : 0, ease: EASE_CINEMATIC }
        }
        className="inline-flex shrink-0 items-center"
      >
        <FilumWordmark className="h-[21px] w-[58.5px]" />
      </motion.span>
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
  full?: boolean;
  compact?: boolean;
  onClick?: () => void;
}

export const FilumActionButton: React.FC<FilumActionButtonProps> = ({
  label = 'Get Android App',
  stepLabel,
  href = '#setup',
  full = false,
  compact = false,
  onClick,
}) => {
  const padding = compact ? 'px-4 py-2 text-xs' : 'px-5 py-3 text-sm';
  const classes = `group inline-flex items-center justify-center gap-2 rounded-full bg-white text-black font-medium transition-all hover:bg-white/92 hover:shadow-[0_10px_28px_-8px_rgba(101,68,183,0.55)] active:scale-[0.98] cursor-pointer ${padding} ${
    full ? 'w-full' : ''
  }`;

  const content = (
    <>
      {stepLabel && (
        <span className="rounded-full bg-[#261a45] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-tight text-white">
          {stepLabel}
        </span>
      )}
      <AndroidMark className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      <span>{label}</span>
      <ChevronRight
        className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} transition-transform group-hover:translate-x-[1.5px]`}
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

  const isExternal = href.startsWith('http');
  return (
    <a
      href={href}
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

export const CopyCommandChip: React.FC<{
  command?: string;
  stepLabel?: string;
  className?: string;
}> = ({ command = 'npx filum setup', stepLabel, className = '' }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
    } catch {
      const el = document.createElement('textarea');
      el.value = command;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? `Copied ${command}` : `Copy ${command}`}
      className={`inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-3 font-mono text-xs text-white/90 transition-all hover:border-[#6544b7]/70 hover:bg-[#261a45]/60 hover:text-white active:scale-[0.98] cursor-pointer ${className}`}
    >
      {stepLabel && (
        <span className="rounded-full bg-[#3b286b]/90 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-tight text-white">
          {stepLabel}
        </span>
      )}
      <Terminal className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
      <span translate="no">$ {command}</span>
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#c4b1f8]" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-white/50" aria-hidden="true" />
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? `${command} copied` : ''}
      </span>
    </button>
  );
};
