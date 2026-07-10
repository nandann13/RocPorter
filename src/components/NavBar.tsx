interface NavBarProps {
  onTranslate: () => void;
  onClear: () => void;
  onDownload: () => void;
  hasInput: boolean;
  hasOutput: boolean;
  isTranslating: boolean;
}

export default function NavBar({
  onTranslate,
  onClear,
  onDownload,
  hasInput,
  hasOutput,
  isTranslating,
}: NavBarProps) {
  return (
    <nav className="flex items-center justify-between h-11 px-4 bg-bg-secondary border-b border-border shrink-0 select-none">
      {/* Left: Brand */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-text-primary tracking-tight">
          RocPorter
        </span>
        <span className="text-[11px] text-text-muted hidden sm:inline">
          CUDA &rarr; ROCm Migration Assistant
        </span>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onTranslate}
          disabled={!hasInput || isTranslating}
          className={`
            px-3 py-1.5 text-[11px] font-medium rounded
            transition-all duration-150 ease-out
            ${
              !hasInput || isTranslating
                ? 'bg-bg-tertiary text-text-disabled cursor-not-allowed'
                : 'bg-accent/15 text-accent hover:bg-accent/25 active:bg-accent/30'
            }
          `}
        >
          {isTranslating ? 'Translating...' : 'Translate'}
        </button>

        <button
          onClick={onClear}
          disabled={!hasInput && !hasOutput}
          className={`
            px-3 py-1.5 text-[11px] font-medium rounded
            transition-all duration-150 ease-out
            ${
              !hasInput && !hasOutput
                ? 'text-text-disabled cursor-not-allowed'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover active:bg-bg-active'
            }
          `}
        >
          Clear
        </button>

        <button
          onClick={onDownload}
          disabled={!hasOutput}
          className={`
            px-3 py-1.5 text-[11px] font-medium rounded
            transition-all duration-150 ease-out
            ${
              !hasOutput
                ? 'text-text-disabled cursor-not-allowed'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover active:bg-bg-active'
            }
          `}
        >
          Download HIP
        </button>
      </div>
    </nav>
  );
}