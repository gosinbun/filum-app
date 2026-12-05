import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { getWindowsTerminalCommands } from './Primitives';

export type WindowsShellMode = 'powershell' | 'cmd';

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
  defaultShell?: WindowsShellMode;
  compact?: boolean;
  className?: string;
}

/**
 * Interactive PowerShell / CMD one-line Windows installer command box
 * powered by `/install.ps1` (or GitHub Raw fallback during local preview).
 */
export const WindowsInstallCommandBox: React.FC<WindowsInstallCommandBoxProps> = ({
  defaultShell = 'powershell',
  compact = false,
  className = '',
}) => {
  const [shell, setShell] = useState<WindowsShellMode>(defaultShell);
  const commands = useMemo(() => getWindowsTerminalCommands(), []);
  const activeCommand = shell === 'powershell' ? commands.powershell : commands.cmd;
  const promptPrefix = shell === 'powershell' ? 'PS>' : 'C:\\>';

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/12 bg-[#0b0a10]/92 transition-colors hover:border-[#6544b7]/55 ${className}`}
    >
      {/* Top Bar: Shell Switcher + Copy Action */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.02] px-3 py-2 sm:px-4 sm:py-2.5">
        <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-white/10 bg-[#12101b] p-0.5 sm:gap-1">
          <button
            type="button"
            onClick={() => setShell('powershell')}
            aria-pressed={shell === 'powershell'}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors cursor-pointer sm:gap-1.5 sm:px-3 sm:text-[11px] ${
              shell === 'powershell'
                ? 'bg-[#6544b7] text-white shadow-[0_4px_14px_-4px_rgba(101,68,183,0.85)]'
                : 'text-white/55 hover:text-white/85'
            }`}
          >
            <Terminal className="h-3 w-3" aria-hidden="true" />
            <span>PowerShell</span>
          </button>
          <button
            type="button"
            onClick={() => setShell('cmd')}
            aria-pressed={shell === 'cmd'}
            className={`rounded-full px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors cursor-pointer sm:px-3 sm:text-[11px] ${
              shell === 'cmd'
                ? 'bg-[#6544b7] text-white shadow-[0_4px_14px_-4px_rgba(101,68,183,0.85)]'
                : 'text-white/55 hover:text-white/85'
            }`}
          >
            CMD
          </button>
        </div>

        <InlineCopyButton text={activeCommand} compact={compact} />
      </div>

      {/* Monospace Single-Line Command */}
      <div
        data-lenis-prevent
        className={`flex items-center gap-2.5 overflow-x-auto font-mono [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          compact ? 'px-3.5 py-3 text-[11.5px]' : 'px-3.5 py-3.5 text-xs sm:px-4 sm:text-[13px]'
        }`}
      >
        <span className="shrink-0 font-semibold text-[#c4b1f8] select-none" aria-hidden="true">
          {promptPrefix}
        </span>
        <code translate="no" className="whitespace-nowrap text-white/92 select-all">
          {activeCommand}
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

/** Compact single-line copyable CLI snippet row (e.g. `filum setup`, env vars). */
export const SingleCommandRow: React.FC<SingleCommandRowProps> = ({
  command,
  prefix = 'PS>',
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
