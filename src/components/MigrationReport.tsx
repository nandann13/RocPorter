import { useState, useEffect, useRef } from 'react';
import type {
  DeveloperReport,
  MigrationSummary,
  RuntimeApiItem,
  LibraryMigrationItem,
  AmdCompatibilityItem,
  CodeChangeItem,
  FixupHint,
  RoadmapStep,
} from '../engine';
import type { SourceAnalysisResult } from '../engine';

// ── Helpers ──

function readinessColor(value: number): string {
  if (value >= 80) return 'text-accent';
  if (value >= 50) return 'text-warning';
  return 'text-destructive';
}
function readinessBg(value: number): string {
  if (value >= 80) return 'bg-accent';
  if (value >= 50) return 'bg-warning';
  return 'bg-destructive';
}
function readinessStroke(value: number): string {
  if (value >= 80) return '#4ec9b0';
  if (value >= 50) return '#cca700';
  return '#f14c4c';
}

function PulseDot({ color = 'bg-accent', active = true }: { color?: string; active?: boolean }) {
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full shrink-0 ${color} ${active ? 'pulse-dot' : ''}`}
      style={{ '--ring-color': active ? 'var(--color-accent)' : 'transparent' } as React.CSSProperties}
      aria-hidden="true"
    />
  );
}

function difficultyBadge(d: string) {
  const map: Record<string, string> = {
    easy: 'bg-accent-dim/20 text-accent border-accent-dim/30',
    medium: 'bg-warning/15 text-warning border-warning/30',
    hard: 'bg-destructive/15 text-destructive border-destructive/30',
    very_hard: 'bg-destructive/20 text-destructive border-destructive/40',
  };
  return map[d] ?? 'bg-bg-hover text-text-muted border-border';
}

// ── Collapsible Card Wrapper ──

function CollapsibleCard({
  title,
  count,
  defaultOpen = false,
  children,
}: {
  title: string;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="card-collapsible">
      <button
        className="card-header flex items-center justify-between w-full px-4 py-2.5 text-left"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <svg
            className={`card-chevron w-3.5 h-3.5 text-text-muted ${open ? 'open' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
          <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">
            {title}
          </span>
          {count !== undefined && (
            <span className="text-[10px] font-mono text-text-muted bg-bg-tertiary px-1.5 py-0.5 rounded">
              {count}
            </span>
          )}
        </div>
      </button>
      <div className={`card-body ${open ? 'open' : ''}`}>
        <div className="px-4 pb-4 pt-1">
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Metric Card ──

function MetricCard({ label, value, sub, className = 'text-text-primary' }: { label: string; value: string | number; sub?: string; className?: string }) {
  return (
    <div className="bg-bg-tertiary rounded-lg border border-border p-3">
      <div className="text-[10px] text-text-muted uppercase tracking-widest mb-1">{label}</div>
      <div className={`text-lg font-semibold font-mono ${className}`}>{value}</div>
      {sub && <div className="text-[10px] text-text-muted mt-0.5">{sub}</div>}
    </div>
  );
}

// ── Animated Circular Gauge ──

function CircularGauge({ value, label, size = 100 }: { value: number; label: string; size?: number }) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => setAnimatedValue(value));
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  const r = 36;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (animatedValue / 100) * circumference;

  const stroke = readinessStroke(value);

  return (
    <div ref={ref} className="flex flex-col items-center gap-1" role="img" aria-label={`${label}: ${value}%`}>
      <svg width={size} height={size} viewBox="0 0 100 100" className="drop-shadow-sm">
        {/* Background ring */}
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-bg-hover)" strokeWidth="8" />
        {/* Value arc */}
        <circle
          cx="50" cy="50" r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 800ms cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
        {/* Center text */}
        <text x="50" y="46" textAnchor="middle" fill="var(--color-text-primary)" fontSize="22" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {Math.round(animatedValue)}
        </text>
        <text x="50" y="62" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10" fontFamily="JetBrains Mono, monospace">
          {label}
        </text>
      </svg>
    </div>
  );
}

// ── Animated Horizontal Progress Bar ──

function AnimatedBar({ value, label, showValue = true, color }: { value: number; label?: string; showValue?: boolean; color?: string }) {
  const [w, setW] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => setW(value));
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  const barColor = color ?? readinessBg(value);

  return (
    <div ref={ref} className="space-y-0.5">
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-[10px] text-text-muted tracking-wide">{label}</span>}
          {showValue && <span className="text-[10px] font-mono text-text-secondary">{Math.round(w)}%</span>}
        </div>
      )}
      <div className="w-full h-2 bg-bg-hover rounded-full overflow-hidden" role="progressbar" aria-valuenow={Math.round(w)} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${w}%`, transition: 'width 600ms cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </div>
    </div>
  );
}

// ── Segmented Stacked Bar ──

function SegmentedBar({ segments }: { segments: { value: number; color: string; label: string }[] }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  if (total === 0) return null;

  const [animated, setAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => setAnimated(true));
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="space-y-1.5">
      <div className="w-full h-3 bg-bg-hover rounded-full overflow-hidden flex" role="img" aria-label={segments.map(s => `${s.label}: ${s.value}`).join(', ')}>
        {segments.map((seg, i) => (
          <div
            key={i}
            className={`h-full first:rounded-l-full last:rounded-r-full transition-all duration-700 ease-out`}
            style={{
              width: animated ? `${(seg.value / total) * 100}%` : '0%',
              backgroundColor: seg.color,
              transitionDelay: `${i * 100}ms`,
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {segments.map((seg, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
            <span className="text-[10px] text-text-muted">{seg.label}</span>
            <span className="text-[10px] font-mono text-text-secondary">{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Difficulty Score Card ──

function DifficultyGauge({ summary }: { summary: MigrationSummary }) {
  const d = summary.migrationDifficulty;
  const readiness = summary.overallRocmReadiness;
  const autoPct = summary.totalCudaApisDetected > 0
    ? Math.round((summary.totalAutomaticTranslations / summary.totalCudaApisDetected) * 100)
    : 0;
  const manualPct = summary.totalCudaApisDetected > 0
    ? Math.round((summary.totalManualReviewItems / summary.totalCudaApisDetected) * 100)
    : 0;

  const severityLevel = d === 'easy' ? 1 : d === 'medium' ? 2 : d === 'hard' ? 3 : 4;
  const levelDots = [
    { level: 1, label: 'Low', color: 'bg-accent' },
    { level: 2, label: 'Medium', color: 'bg-warning' },
    { level: 3, label: 'High', color: 'bg-destructive' },
    { level: 4, label: 'Critical', color: 'bg-destructive' },
  ];

  return (
    <>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Left — Circular Gauge */}
      <div className="flex items-center justify-center">
        <CircularGauge value={readiness} label="READINESS" size={130} />
      </div>

      {/* Middle — Severity & Metrics */}
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">Difficulty Level</span>
            <span className={`text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded border ${difficultyBadge(d)}`}>
              {d.replace('_', ' ').toUpperCase()}
            </span>
          </div>
          {/* Visual severity indicator */}
          <div className="flex items-center gap-1.5">
            {levelDots.map((dot) => (
              <div key={dot.level} className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${severityLevel >= dot.level ? dot.color : 'bg-bg-hover'}`} />
                <span className={`text-[9px] ${severityLevel >= dot.level ? 'text-text-secondary' : 'text-text-muted'}`}>
                  {dot.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MetricCard label="Effort" value={summary.estimatedEngineeringEffort} sub={summary.effortExplanation} className="text-text-primary" />
          <MetricCard label="Source Lines" value={summary.sourceLines.toLocaleString()} className="text-text-primary" />
        </div>

        {summary.unknownSymbolCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-destructive/10 border border-destructive/20">
            <svg className="w-3.5 h-3.5 text-destructive shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span className="text-[11px] text-destructive">{summary.unknownSymbolCount} unknown symbol{summary.unknownSymbolCount !== 1 ? 's' : ''} detected</span>
          </div>
        )}
      </div>

      {/* Right — Progress Breakdown */}
      <div className="space-y-3">
        <AnimatedBar value={readiness} label="ROCm Readiness" />
        <AnimatedBar value={autoPct} label="Automatic Translation" color="bg-accent" />
        <AnimatedBar value={manualPct} label="Manual Review Needed" color="bg-warning" />
        <AnimatedBar value={Math.min(100, autoPct + manualPct)} label="API Coverage" color="bg-info" />
      </div>
    </div>
      <MigrationPipeline summary={summary} />
    </>
  );
}

// ── Migration Pipeline Tracker ──

function MigrationPipeline({ summary }: { summary: MigrationSummary }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => setVisible(true));
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const autoPct = summary.totalCudaApisDetected > 0
    ? Math.round((summary.totalAutomaticTranslations / summary.totalCudaApisDetected) * 100)
    : 0;
  const manualPct = summary.totalCudaApisDetected > 0
    ? Math.round((summary.totalManualReviewItems / summary.totalCudaApisDetected) * 100)
    : 0;

  const stages = [
    {
      id: 'parse',
      label: 'Parse',
      status: 'complete' as const,
      detail: `${summary.sourceLines} lines parsed`,
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
    },
    {
      id: 'analyze',
      label: 'Analyze',
      status: 'complete' as const,
      detail: `${summary.totalCudaApisDetected} CUDA APIs detected`,
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
    },
    {
      id: 'translate',
      label: 'Translate',
      status: summary.totalAutomaticTranslations > 0 ? 'complete' as const : 'pending' as const,
      detail: `${summary.totalAutomaticTranslations} auto-translated (${autoPct}%)`,
      icon: summary.totalAutomaticTranslations > 0
        ? (
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )
        : (
          <span className="w-3.5 h-3.5 flex items-center justify-center text-[9px] font-mono font-bold text-text-muted">···</span>
        ),
    },
    {
      id: 'review',
      label: 'Review',
      status: summary.totalManualReviewItems > 0 ? 'active' as const : 'pending' as const,
      detail: summary.totalManualReviewItems > 0
        ? `${summary.totalManualReviewItems} items need review`
        : 'No manual fixes needed',
      icon: summary.totalManualReviewItems > 0
        ? (
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
          </svg>
        )
        : (
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ),
    },
  ];

  // Determine node colors
  const nodeColor = (status: string) => {
    if (status === 'complete') return 'bg-accent text-bg-primary';
    if (status === 'active') return 'bg-accent-dim/30 text-accent border border-accent-dim/50';
    return 'bg-bg-hover text-text-muted border border-border';
  };

  const connectorDone = (idx: number) => {
    // Connector after a complete stage is done; after active is also done
    return stages[idx]?.status === 'complete' || stages[idx]?.status === 'active';
  };

  return (
    <div ref={ref} className="mt-4 pt-4 border-t border-border">
      <div className="flex items-center gap-2 mb-3">
        <PulseDot active={summary.totalManualReviewItems > 0} color={summary.totalManualReviewItems > 0 ? 'bg-warning' : 'bg-accent'} />
        <span className="text-[10px] font-semibold text-text-muted uppercase tracking-widest">Migration Pipeline</span>
      </div>
      <div className="flex items-start pipeline-stagger" role="list" aria-label="Migration pipeline stages">
        {stages.map((stage, i) => (
          <div key={stage.id} className="flex items-start flex-1 min-w-0" role="listitem">
            {/* Node + label column */}
            <div className={`pipeline-step ${stage.status}`}>
              <div className={`pipeline-node w-7 h-7 rounded-full flex items-center justify-center text-[11px] ${nodeColor(stage.status)} transition-all duration-300`}>
                {stage.icon}
              </div>
              <div className="mt-1.5 text-center" style={{ maxWidth: '80px' }}>
                <div className="text-[10px] font-semibold text-text-primary tracking-wide">{stage.label}</div>
                <div className="text-[8px] text-text-muted leading-tight mt-0.5 break-words">{stage.detail}</div>
              </div>
            </div>
            {/* Connector line (not after the last) */}
            {i < stages.length - 1 && (
              <div className="flex items-center self-center mx-1.5 mt-3 flex-1" style={{ minWidth: '20px' }}>
                <div className={`pipeline-connector ${visible && connectorDone(i) ? 'done' : ''}`} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Section Content Components ──

function SummaryContent({ summary }: { summary: MigrationSummary }) {
  const autoPct = summary.totalCudaApisDetected > 0
    ? Math.round((summary.totalAutomaticTranslations / summary.totalCudaApisDetected) * 100)
    : 0;
  const manualPct = summary.totalCudaApisDetected > 0
    ? Math.round((summary.totalManualReviewItems / summary.totalCudaApisDetected) * 100)
    : 0;
  const unknownPct = summary.totalCudaApisDetected > 0
    ? Math.round((summary.unknownSymbolCount / summary.totalCudaApisDetected) * 100)
    : 0;

  const segments = [
    { value: summary.totalAutomaticTranslations, color: '#4ec9b0', label: 'Automatic' },
    { value: summary.totalManualReviewItems, color: '#cca700', label: 'Manual Review' },
    { value: summary.unknownSymbolCount, color: '#f14c4c', label: 'Unknown' },
  ];

  return (
    <div className="space-y-4">
      {/* Top row — key metrics + circular gauge */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 items-start">
        <div className="md:col-span-1 flex justify-center">
          <CircularGauge value={summary.overallRocmReadiness} label="READINESS" size={110} />
        </div>
        <div className="md:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <MetricCard label="Difficulty" value={summary.migrationDifficulty.replace('_', ' ')} className={readinessColor(summary.overallRocmReadiness)} />
          <MetricCard label="Effort" value={summary.estimatedEngineeringEffort} sub={summary.effortExplanation} className="text-text-primary" />
          <MetricCard label="Source Lines" value={summary.sourceLines.toLocaleString()} sub={`${summary.sourceLines} lines`} className="text-text-primary" />
          <MetricCard label="CUDA APIs" value={summary.totalCudaApisDetected} className="text-text-secondary" />
        </div>
      </div>

      {/* Segmented breakdown bar */}
      <SegmentedBar segments={segments} />
    </div>
  );
}

function DetectedPatternsContent({ features }: { features: SourceAnalysisResult }) {
  const items = features.features ?? [];

  if (items.length === 0) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-bg-tertiary/50 border border-dashed border-border">
        <svg className="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span className="text-xs text-text-muted">No CUDA patterns detected in the source.</span>
      </div>
    );
  }

  // Group individual detections by feature name to show occurrence counts
  const groupedMap = new Map<string, { count: number; severity: string }>();
  for (const f of items) {
    const key = f.feature;
    const existing = groupedMap.get(key);
    if (existing) {
      existing.count++;
    } else {
      groupedMap.set(key, { count: 1, severity: f.severity });
    }
  }
  const grouped = [...groupedMap.entries()].map(([name, data]) => ({
    name,
    count: data.count,
    severity: data.severity,
  }));

  // Severity distribution (actual values: 'error' | 'warning' | 'info')
  const errorCount = items.filter(f => f.severity === 'error').length;
  const warningCount = items.filter(f => f.severity === 'warning').length;
  const infoCount = items.filter(f => f.severity === 'info').length;

  const sevSegments = [
    { value: errorCount, color: '#f14c4c', label: 'Error' },
    { value: warningCount, color: '#cca700', label: 'Warning' },
    { value: infoCount, color: '#3a8a7a', label: 'Info' },
  ];

  return (
    <div className="space-y-3">
      {/* Severity distribution bar */}
      <SegmentedBar segments={sevSegments} />
      {/* Pattern list (grouped by unique feature name) */}
      <div className="space-y-1">
        {grouped.map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between px-3 py-1.5 rounded text-xs hover:bg-bg-hover transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-text-primary truncate">{item.name}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-[10px] text-text-muted">{item.count}×</span>
              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                item.severity === 'error' ? 'bg-destructive/15 text-destructive'
                : item.severity === 'warning' ? 'bg-warning/15 text-warning'
                : 'bg-accent-dim/20 text-accent'
              }`}>
                {item.severity}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Lightweight CUDA/HIP syntax highlighter.
 * Tokenises a single code line into spans with CSS classes for API names,
 * types, literals, punctuation, and comments.
 */
function highlight(line: string): React.ReactNode[] {
  // Types and keywords
  const typePattern = /\b(cudaError_t|hipError_t|size_t|int|float|double|char|void|bool|unsigned|signed|long|short|const|struct|enum|__shared__|__device__|__global__|__host__)\b/g;
  // String literals
  const strPattern = /"[^"]*"/g;
  // Numeric literals
  const numPattern = /\b(\d+\.?\d*|0x[0-9a-fA-F]+)\b/g;
  // Comments
  const commentPattern = /(\/\/.*$)/gm;

  const tokens: React.ReactNode[] = [];
  let remaining = line;
  let idx = 0;

  while (remaining.length > 0) {
    // Check for comment (// ...)
    const cMatch = commentPattern.exec(line);
    if (cMatch && cMatch.index === line.length - remaining.length) {
      tokens.push(<span key={idx++} className="text-text-dim italic">{remaining}</span>);
      break;
    }

    // Check for string literal
    const sMatch = remaining.match(strPattern);
    if (sMatch && remaining.startsWith(sMatch[0])) {
      tokens.push(<span key={idx++} className="text-accent-dim">{sMatch[0]}</span>);
      remaining = remaining.slice(sMatch[0].length);
      continue;
    }

    // Check for number literal
    const nMatch = remaining.match(numPattern);
    if (nMatch && remaining.startsWith(nMatch[0])) {
      tokens.push(<span key={idx++} className="text-info">{nMatch[0]}</span>);
      remaining = remaining.slice(nMatch[0].length);
      continue;
    }

    // Check for CUDA/HIP API call (word followed by '(')
    const apiMatch = remaining.match(/^(\b[a-z][a-zA-Z0-9_]*)\s*\(/);
    if (apiMatch) {
      tokens.push(<span key={idx++} className="text-accent font-medium">{apiMatch[1]}</span>);
      remaining = remaining.slice(apiMatch[1].length);
      continue;
    }

    // Check for type/keyword
    const tMatch = remaining.match(typePattern);
    if (tMatch && remaining.startsWith(tMatch[0])) {
      tokens.push(<span key={idx++} className="text-secondary font-medium">{tMatch[0]}</span>);
      remaining = remaining.slice(tMatch[0].length);
      continue;
    }

    // Check for macro-like constructs (<<< >>>)
    const macroMatch = remaining.match(/^(<<<|>>>)/);
    if (macroMatch) {
      tokens.push(<span key={idx++} className="text-warning font-bold">{macroMatch[1]}</span>);
      remaining = remaining.slice(macroMatch[1].length);
      continue;
    }

    // Single character — just emit it
    const ch = remaining[0];
    if (ch === '(' || ch === ')' || ch === '{' || ch === '}' || ch === '[' || ch === ']') {
      tokens.push(<span key={idx++} className="text-text-muted">{ch}</span>);
    } else if (ch === ';') {
      tokens.push(<span key={idx++} className="text-text-dim">{ch}</span>);
    } else {
      tokens.push(<span key={idx++}>{ch}</span>);
    }
    remaining = remaining.slice(1);
  }

  return tokens;
}

function CodeChangesContent({ items }: { items: CodeChangeItem[] }) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  if (items.length === 0) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-bg-tertiary/50 border border-dashed border-border">
        <svg className="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span className="text-xs text-text-muted">No automatic code changes to report.</span>
      </div>
    );
  }

  const totalLines = items.reduce((sum, item) => sum + item.lineNumbers.length, 0);

  return (
    <div className="space-y-3">
      {/* Summary header */}
      <div className="flex items-center gap-3 text-xs text-text-muted">
        <span className="flex items-center gap-1">
          <svg className="w-3.5 h-3.5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          {items.length} change{items.length !== 1 ? 's' : ''} across {totalLines} line{totalLines !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Change groups */}
      <div className="space-y-2">
        {items.map((item, i) => {
          const isExpanded = expandedId === i;
          const hasSample = item.sampleLine && item.sampleLine !== `${item.original}(...);`;

          return (
            <div
              key={i}
              className="rounded-lg border border-border bg-bg-tertiary overflow-hidden transition-all duration-200"
            >
              {/* Clickable header row */}
              <button
                className="flex items-center justify-between w-full px-3 py-2 text-left hover:bg-bg-hover transition-colors cursor-pointer"
                onClick={() => setExpandedId(isExpanded ? null : i)}
                aria-expanded={isExpanded}
                aria-controls={`code-change-detail-${i}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <svg
                    className={`w-3 h-3 text-text-muted shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                  <span className="text-xs font-semibold text-text-primary font-mono">{item.original}</span>
                  <svg className="w-3 h-3 text-accent shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                  </svg>
                  <span className="text-xs font-semibold text-accent font-mono">{item.replacement}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-text-muted">{item.occurrences}×</span>
                  <div className="flex flex-wrap gap-1">
                    {item.lineNumbers.slice(0, 4).map((ln, j) => (
                      <span key={j} className="text-[10px] font-mono text-text-muted bg-bg-hover px-1.5 py-0.5 rounded">L{ln}</span>
                    ))}
                    {item.lineNumbers.length > 4 && (
                      <span className="text-[10px] text-text-muted">+{item.lineNumbers.length - 4}</span>
                    )}
                  </div>
                </div>
              </button>

              {/* Expandable diff block */}
              <div
                id={`code-change-detail-${i}`}
                className={`overflow-hidden transition-all duration-250 ease-out`}
                style={{
                  maxHeight: isExpanded ? '300px' : '0px',
                  opacity: isExpanded ? 1 : 0,
                }}
              >
                <div className="px-3 pb-3 pt-0.5 space-y-1.5 border-t border-border/50">
                  {/* Before (CUDA) */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-semibold text-destructive uppercase tracking-wider shrink-0 w-14">Before</span>
                    <code className="font-mono text-xs text-text-primary bg-bg-primary px-2.5 py-1 rounded border border-border/40 overflow-x-auto whitespace-nowrap flex-1">
                      {highlight(item.sampleLine)}
                    </code>
                  </div>
                  {/* After (HIP) */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-semibold text-accent uppercase tracking-wider shrink-0 w-14">After</span>
                    <code className="font-mono text-xs text-text-primary bg-bg-primary px-2.5 py-1 rounded border border-border/40 overflow-x-auto whitespace-nowrap flex-1">
                      {highlight(item.hipLine)}
                    </code>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DifficultyContent({ summary }: { summary: MigrationSummary }) {
  return <DifficultyGauge summary={summary} />;
}

function LibraryContent({ items }: { items: LibraryMigrationItem[] }) {
  if (items.length === 0) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-bg-tertiary/50 border border-dashed border-border">
        <svg className="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span className="text-xs text-text-muted">No CUDA library dependencies detected.</span>
      </div>
    );
  }

  // Migration type distribution
  const autoCount = items.filter(i => i.migrationType === 'Automatic').length;
  const manualCount = items.filter(i => i.migrationType === 'Manual').length;
  const unsupportedCount = items.filter(i => i.migrationType === 'Unsupported').length;
  const libSegments = [
    { value: autoCount, color: '#4ec9b0', label: 'Automatic' },
    { value: manualCount, color: '#cca700', label: 'Manual' },
    { value: unsupportedCount, color: '#f14c4c', label: 'Unsupported' },
  ];

  const typeColors: Record<string, string> = {
    Automatic: 'text-accent',
    Manual: 'text-warning',
    Unsupported: 'text-destructive',
  };

  return (
    <div className="space-y-3">
      <SegmentedBar segments={libSegments} />
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="bg-bg-tertiary rounded-lg border border-border p-3">
            <div className="flex items-start justify-between mb-1.5">
              <div>
                <span className="text-sm font-medium text-text-primary">{item.library}</span>
                <span className="mx-1.5 text-xs text-text-muted">→</span>
                <span className="text-xs font-mono text-accent">{item.amdEquivalent}</span>
              </div>
              <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded ${typeColors[item.migrationType]} bg-bg-hover`}>
                {item.migrationType}
              </span>
            </div>
            <p className="text-xs text-text-secondary">{item.details}</p>
            <p className="text-xs text-warning mt-1">{item.recommendation}</p>
            <div className="mt-1 text-[10px] text-text-muted">{item.occurrences} occurrence{item.occurrences !== 1 ? 's' : ''}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CompatibilityContent({ items }: { items: AmdCompatibilityItem[] }) {
  if (items.length === 0) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-bg-tertiary/50 border border-dashed border-border">
        <svg className="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span className="text-xs text-text-muted">No AMD compatibility concerns found.</span>
      </div>
    );
  }

  // Severity distribution
  const errorCount = items.filter(i => i.severity === 'Error').length;
  const warningCount = items.filter(i => i.severity === 'Warning').length;
  const infoCount = items.filter(i => i.severity === 'Info').length;
  const compatSegments = [
    { value: errorCount, color: '#f14c4c', label: 'Error' },
    { value: warningCount, color: '#cca700', label: 'Warning' },
    { value: infoCount, color: '#3794ff', label: 'Info' },
  ];

  const sevColors: Record<string, string> = {
    Info: 'border-accent-dim text-accent',
    Warning: 'border-warning/40 text-warning',
    Error: 'border-destructive/40 text-destructive',
  };
  const sevBadge: Record<string, string> = {
    Info: 'bg-accent-dim/20 text-accent',
    Warning: 'bg-warning/15 text-warning',
    Error: 'bg-destructive/15 text-destructive',
  };

  return (
    <div className="space-y-3">
      <SegmentedBar segments={compatSegments} />
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className={`rounded-lg border-l-2 ${sevColors[item.severity]} bg-bg-tertiary p-3`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-text-primary">{item.feature}</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${sevBadge[item.severity]}`}>
                {item.severity}
              </span>
            </div>
            <p className="text-xs text-text-secondary">{item.explanation}</p>
            <p className="text-xs text-text-muted mt-1">{item.recommendation}</p>
            <div className="mt-1 text-[10px] text-text-muted">{item.occurrences} occurrence{item.occurrences !== 1 ? 's' : ''}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FixupHintsContent({ items }: { items: FixupHint[] }) {
  if (items.length === 0) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-bg-tertiary/50 border border-dashed border-border">
        <svg className="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span className="text-xs text-text-muted">No fixup suggestions. Code should compile cleanly.</span>
      </div>
    );
  }

  // Priority distribution
  const critCount = items.filter(i => i.priority === 'critical').length;
  const highCount = items.filter(i => i.priority === 'high').length;
  const medCount = items.filter(i => i.priority === 'medium').length;
  const lowCount = items.filter(i => i.priority === 'low').length;
  const fixupSegments = [
    { value: critCount, color: '#f14c4c', label: 'Critical' },
    { value: highCount, color: '#cca700', label: 'High' },
    { value: medCount, color: '#3a8a7a', label: 'Medium' },
    { value: lowCount, color: '#6e6e6e', label: 'Low' },
  ];

  const priorityColors: Record<string, string> = {
    critical: 'border-destructive/60',
    high: 'border-warning/40',
    medium: 'border-accent-dim/40',
    low: 'border-border',
  };
  const priorityLabels: Record<string, string> = {
    critical: 'border-destructive/30 bg-destructive/10 text-destructive',
    high: 'border-warning/30 bg-warning/10 text-warning',
    medium: 'border-accent-dim/30 bg-accent-dim/20 text-accent',
    low: 'border-border bg-bg-hover text-text-muted',
  };

  return (
    <div className="space-y-3">
      <SegmentedBar segments={fixupSegments} />
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className={`rounded-lg border-l-2 ${priorityColors[item.priority]} bg-bg-tertiary p-3`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-text-primary">{item.feature}</span>
              <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded border ${priorityLabels[item.priority]}`}>
                {item.priority}
              </span>
            </div>
            <p className="text-xs text-text-secondary">{item.suggestion}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RoadmapContent({ steps }: { steps: RoadmapStep[] }) {
  if (steps.length === 0) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-bg-tertiary/50 border border-dashed border-border">
        <svg className="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span className="text-xs text-text-muted">No migration steps to generate. Nothing to migrate.</span>
      </div>
    );
  }

  const priorityBadge: Record<string, string> = {
    Low: 'bg-accent-dim/20 text-accent border-accent-dim/30',
    Medium: 'bg-warning/10 text-warning border-warning/30',
    High: 'bg-destructive/10 text-destructive border-destructive/30',
    Critical: 'bg-destructive/20 text-destructive border-destructive/40',
  };

  const typeIcon = (type: string) =>
    type === 'Automatic' ? (
      <svg className="w-4 h-4 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 7h-4.5a2.5 2.5 0 0 1 0-5H20" /><path d="M4 7h4.5a2.5 2.5 0 0 0 0-5H4" /><path d="M20 17h-4.5a2.5 2.5 0 0 0 0 5H20" /><path d="M4 17h4.5a2.5 2.5 0 0 1 0 5H4" /><line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );

  // Statistics for the header
  const autoCount = steps.filter(s => s.type === 'Automatic').length;
  const manualCount = steps.filter(s => s.type === 'Manual').length;
  const totalEffortEstimate = (() => {
    // Sum up macro-level estimates: count the "high" effort steps
    const highEffortSteps = steps.filter(s =>
      s.estimatedEffort.includes('hours') || s.estimatedEffort.includes('days') || s.estimatedEffort.includes('weeks')
    ).length;
    if (highEffortSteps >= 3) return 'Several weeks';
    if (highEffortSteps >= 1) return '1–3 days';
    return '< 2 hours';
  })();

  return (
    <div className="space-y-4">
      {/* Compact stats row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-bg-tertiary rounded-lg border border-border p-2.5 text-center">
          <div className="text-lg font-semibold font-mono text-text-primary">{steps.length}</div>
          <div className="text-[10px] text-text-muted uppercase tracking-wider">Steps</div>
        </div>
        <div className="bg-bg-tertiary rounded-lg border border-border p-2.5 text-center">
          <div className="text-lg font-semibold font-mono text-accent">{autoCount}</div>
          <div className="text-[10px] text-text-muted uppercase tracking-wider">Automatic</div>
        </div>
        <div className="bg-bg-tertiary rounded-lg border border-border p-2.5 text-center">
          <div className="text-lg font-semibold font-mono text-warning">{manualCount}</div>
          <div className="text-[10px] text-text-muted uppercase tracking-wider">Manual</div>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative" role="list" aria-label="Migration roadmap steps">
        {/* Vertical connector line */}
        <div className="absolute left-[18px] top-2 bottom-2 w-px bg-border" aria-hidden="true" />

        {steps.map((step, i) => {
          const isFirst = i === 0;
          const isLast = i === steps.length - 1;
          return (
            <div key={step.stepNumber} className="relative flex items-start gap-4 pb-5 last:pb-0" role="listitem">
              {/* Timeline node */}
              <div className={`relative z-10 flex items-center justify-center w-9 h-9 rounded-full border-2 shrink-0 transition-colors ${
                step.type === 'Automatic'
                  ? 'border-accent/50 bg-accent-dim/20'
                  : step.priority === 'Critical'
                    ? 'border-destructive/50 bg-destructive/10'
                    : 'border-warning/40 bg-warning/10'
              }`}>
                {typeIcon(step.type)}
              </div>

              {/* Step content */}
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center flex-wrap gap-2 mb-1">
                  <span className="text-[10px] font-mono text-text-muted bg-bg-hover px-1.5 py-0.5 rounded">
                    #{step.stepNumber}
                  </span>
                  <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border ${priorityBadge[step.priority]}`}>
                    {step.priority}
                  </span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    step.type === 'Automatic' ? 'text-accent bg-accent-dim/20' : 'text-warning bg-warning/10'
                  }`}>
                    {step.type}
                  </span>
                  <span className="text-[10px] font-mono text-text-muted ml-auto">
                    {step.estimatedEffort}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-text-primary">{step.title}</h4>
                <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function HistoryContent() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const history = [
    { id: 1, date: '2026-07-10', source: 'vectorAdd.cu', lines: 42, readiness: 92, success: true },
    { id: 2, date: '2026-07-09', source: 'matrixMul.cu', lines: 156, readiness: 78, success: true },
    { id: 3, date: '2026-07-08', source: 'reduceKernel.cu', lines: 28, readiness: 95, success: true },
  ];

  return (
    <div className="space-y-1.5">
      {history.length === 0 ? (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-bg-tertiary/50 border border-dashed border-border">
          <svg className="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
          <span className="text-xs text-text-muted">Translation history will appear here after each run.</span>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-3.5 h-3.5 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            <span className="text-[10px] text-text-muted tracking-wide uppercase">Recent Translations</span>
          </div>
          {history.map((h, i) => (
            <div
              key={h.id}
              className="flex items-center justify-between px-3 py-2 rounded text-xs hover:bg-bg-hover transition-colors cursor-pointer"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-text-muted font-mono">{h.date}</span>
                <span className="font-mono text-text-primary truncate">{h.source}</span>
                <span className="text-text-muted">{h.lines} lines</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-16 h-1.5 bg-bg-hover rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${h.readiness >= 80 ? 'bg-accent' : h.readiness >= 50 ? 'bg-warning' : 'bg-destructive'} transition-all duration-300`}
                    style={{ width: hoveredIndex === i ? `${h.readiness}%` : '0%' }}
                  />
                </div>
                <span className={`text-[10px] font-mono ${h.readiness >= 80 ? 'text-accent' : h.readiness >= 50 ? 'text-warning' : 'text-destructive'}`}>
                  {h.readiness}%
                </span>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}


// ── Main Component ──

interface MigrationReportProps {
  report: DeveloperReport;
  features: SourceAnalysisResult;
}

export default function MigrationReport({ report, features }: MigrationReportProps) {
  const cards = [
    {
      key: 'summary',
      title: 'Migration Summary',
      count: undefined,
      content: <SummaryContent summary={report.migrationSummary} />,
    },
    {
      key: 'patterns',
      title: 'Detected Patterns',
      count: features.summary.totalFeatures ?? features.features?.length,
      content: <DetectedPatternsContent features={features} />,
    },
    {
      key: 'difficulty',
      title: 'Migration Difficulty',
      count: undefined,
      content: <DifficultyContent summary={report.migrationSummary} />,
    },
    {
      key: 'code-changes',
      title: 'Code Changes',
      count: report.codeChanges.length,
      content: <CodeChangesContent items={report.codeChanges} />,
    },
    {
      key: 'libraries',
      title: 'CUDA Library Migration',
      count: report.cudaLibraryMigration.length,
      content: <LibraryContent items={report.cudaLibraryMigration} />,
    },
    {
      key: 'compatibility',
      title: 'AMD Compatibility Checks',
      count: report.amdCompatibility.length,
      content: <CompatibilityContent items={report.amdCompatibility} />,
    },
    {
      key: 'fixup',
      title: 'Fixup Hints',
      count: report.fixupHints.length,
      content: <FixupHintsContent items={report.fixupHints} />,
    },
    {
      key: 'roadmap',
      title: 'Migration Roadmap',
      count: report.roadmap?.length,
      defaultOpen: true,
      content: <RoadmapContent steps={report.roadmap ?? []} />,
    },
    {
      key: 'history',
      title: 'History',
      count: undefined,
      content: <HistoryContent />,
    },
  ];

  return (
    <div className="bg-bg-primary animate-fade-in">
      <div className="p-4">
        <div className="max-w-4xl mx-auto space-y-2">
          {cards.map((card) => (
            <CollapsibleCard key={card.key} title={card.title} count={card.count} defaultOpen={card.defaultOpen}>
              {card.content}
            </CollapsibleCard>
          ))}
        </div>
      </div>
    </div>
  );
}