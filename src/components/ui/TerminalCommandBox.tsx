import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { getWindowsTerminalCommands } from './Primitives';

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to textarea copy fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

interface CopyButtonProps {
  text: string;
  compact?: boolean;
  label?: string;
}

export const InlineCopyButton: React.FC<CopyButtonProps> = ({
  text,
  compact = false,
  label = 'Copy',
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(text);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? 'Copied to clipboard' : `Copy command: ${text}`}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border font-medium transition-all active:scale-[0.97] cursor-pointer ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
      } ${
        copied
          ? 'border-[#9b7ce8]/70 bg-[#3b286b]/85 text-[#e6dcff] shadow-[0_0_20px_-6px_rgba(155,124,232,0.8)]'
          : 'border-white/14 bg-white/[0.06] text-white/85 hover:border-[#6544b7] hover:bg-[#261a45]/75 hover:text-white'
      }`}
    >
      {copied ? (
        <>
          <Check className={compact ? 'h-3 w-3 text-[#c4b1f8]' : 'h-3.5 w-3.5 text-[#c4b1f8]'} aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

interface WindowsInstallCommandBoxProps {
  compact?: boolean;
  className?: string;
}

/**
 * Single-mode Windows Command Prompt (CMD) one-line installer box
 * backed by `/install.ps1` (or GitHub Raw fallback during local preview).
 */
export const WindowsInstallCommandBox: React.FC<WindowsInstallCommandBoxProps> = ({
  compact = false,
  className = '',
}) => {
  const { cmd } = useMemo(() => getWindowsTerminalCommands(), []);

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/12 bg-[#0b0a10]/92 transition-colors hover:border-[#6544b7]/55 ${className}`}
    >
      {/* Top Bar: CMD Label + Copy Action */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.02] px-3.5 py-2 sm:px-4 sm:py-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#261a45] px-3 py-1 font-mono text-[11px] font-medium text-[#d5c6ff] ring-1 ring-[#6544b7]/45">
          <Terminal className="h-3 w-3" aria-hidden="true" />
          <span>CMD</span>
        </span>

        <InlineCopyButton text={cmd} compact={compact} />
      </div>

      {/* Monospace Single-Line CMD Command */}
      <div
        data-lenis-prevent
        className={`flex items-center gap-2.5 overflow-x-auto font-mono [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          compact ? 'px-3.5 py-3 text-[11.5px]' : 'px-3.5 py-3.5 text-xs sm:px-4 sm:text-[13px]'
        }`}
      >
        <span className="shrink-0 font-semibold text-[#c4b1f8] select-none" aria-hidden="true">
          C:\&gt;
        </span>
        <code translate="no" className="whitespace-nowrap text-white/92 select-all">
          {cmd}
        </code>
      </div>
    </div>
  );
};

interface SingleCommandRowProps {
  command: string;
  prefix?: string;
  label?: string;
  className?: string;
}

/** Compact single-line copyable CLI snippet row (e.g. `filum setup`). */
export const SingleCommandRow: React.FC<SingleCommandRowProps> = ({
  command,
  prefix = 'C:\\>',
  label,
  className = '',
}) => (
  <div
    className={`flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b0a10]/90 px-3.5 py-2.5 transition-colors hover:border-[#6544b7]/50 ${className}`}
  >
    <div
      data-lenis-prevent
      className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto font-mono text-xs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {label && (
        <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-white/55">
          {label}
        </span>
      )}
      <span className="shrink-0 font-semibold text-[#c4b1f8] select-none" aria-hidden="true">
        {prefix}
      </span>
      <code translate="no" className="whitespace-nowrap text-white/90 select-all">
        {command}
      </code>
    </div>
    <InlineCopyButton text={command} compact />
  </div>
);
