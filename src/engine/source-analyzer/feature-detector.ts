/**
 * Feature Detector — runs detection patterns against CUDA source text.
 *
 * Operates line-by-line, matching against ordered regex patterns.
 * The first match per symbol position "claims" the detection, preventing
 * the fallback catch-all from overriding a more specific detection.
 */

import type { DetectedFeature, FeatureCategory, SourceAnalysisResult, AnalysisSummary } from './types';
import { ALL_PATTERNS } from './patterns';
import type { DetectionPattern } from './patterns';
import { checkMaskWidth } from './mask-width-check';

// ── Helpers ──

/**
 * Remove line and block comments from a line of code.
 * Block comments that span multiple lines are handled by stripping
 * anything after the first unclosed '/*' marker.
 */
function stripComments(line: string): string {
  // Remove single-line comments (// ...)
  let cleaned = line.replace(/\/\/.*$/, '');
  // Remove block comment content on this line (/* ... */)
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
  // If a block comment starts but doesn't end on this line, strip from the start onward
  cleaned = cleaned.replace(/\/\*.*$/, '');
  return cleaned;
}

/**
 * Check if a position in a line is inside a string literal.
 */
function isInsideString(line: string, position: number): boolean {
  let inDouble = false;
  let inSingle = false;
  let escaped = false;

  for (let i = 0; i < position && i < line.length; i++) {
    const ch = line[i];
    if (escaped) { escaped = false; continue; }
    if (ch === '\\') { escaped = true; continue; }
    if (ch === '"' && !inSingle) inDouble = !inDouble;
    if (ch === "'" && !inDouble) inSingle = !inSingle;
  }

  return inDouble || inSingle;
}

/**
 * A match that has been claimed — used to avoid double-detecting
 * positions that overlap with a previous match.
 */
interface ClaimedRange {
  start: number;
  end: number;
}

/**
 * Check if a position range overlaps any already-claimed range.
 */
function isClaimed(range: { start: number; end: number }, claimed: ClaimedRange[]): boolean {
  return claimed.some(c => range.start < c.end && range.end > c.start);
}

// ── Core Detection ──

/**
 * Analyze a single line of CUDA source code against all known patterns.
 *
 * @param line - The raw source line
 * @param lineNumber - 1-based line number
 * @param claimed - mutable array of already-claimed position ranges (updated in place)
 * @param patternFilter - optional set of categories to limit which patterns are tested
 * @returns Array of detected features from this line
 */
export function analyzeLine(
  line: string,
  lineNumber: number,
  claimed: ClaimedRange[] = [],
  patternFilter?: Set<FeatureCategory>,
): DetectedFeature[] {
  const features: DetectedFeature[] = [];
  const cleaned = stripComments(line);

  for (const pattern of ALL_PATTERNS) {
    // Apply category filter if specified
    if (patternFilter && !patternFilter.has(pattern.category)) continue;

    // Reset regex state
    pattern.regex.lastIndex = 0;

    let match: RegExpExecArray | null;
    while ((match = pattern.regex.exec(cleaned)) !== null) {
      const range = { start: match.index, end: match.index + match[0].length };

      // Skip if inside a string literal
      if (isInsideString(cleaned, match.index)) continue;

      // Skip if this position is already claimed by a more specific pattern
      if (isClaimed(range, claimed)) continue;

      claimed.push(range);

      features.push({
        feature: pattern.name,
        category: pattern.category,
        line: lineNumber,
        match: match[0],
        severity: pattern.severity,
        requiresManualReview: pattern.requiresManualReview,
        suggestion: pattern.suggestion,
      });
    }
  }

  return features;
}

// ── Multi-line analysis ──

/**
 * Analyze CUDA source code and detect all features.
 *
 * Handles multi-line kernel launches, block comments, etc.
 * Comments are stripped per-line before matching.
 *
 * @param source - The full CUDA source code as a string
 * @param fileName - Optional file name for metadata
 * @returns Structured analysis result
 */
export function analyzeSource(source: string, fileName?: string): SourceAnalysisResult {
  const lines = source.split('\n');
  const allFeatures: DetectedFeature[] = [];

  // Track block-comment state across lines
  let inBlockComment = false;

  for (let i = 0; i < lines.length; i++) {
    const lineNumber = i + 1; // 1-based
    const rawLine = lines[i];

    // Skip lines entirely within block comments
    if (inBlockComment) {
      if (rawLine.includes('*/')) {
        inBlockComment = false;
      }
      continue;
    }

    // Check if this line starts a block comment (and it doesn't end on the same line)
    const stripped = rawLine.replace(/\/\/.*$/, '').trim();
    if (stripped.startsWith('/*')) {
      if (!stripped.includes('*/')) {
        inBlockComment = true;
        continue;
      }
    }

    // Fresh claimed array per-line: prevents a symbol at the same column position
    // on a different line from being incorrectly skipped. The per-line claimed
    // mechanism still prevents catch-all patterns from double-detecting a symbol
    // that a more specific pattern already matched on the same line.
    const claimed: ClaimedRange[] = [];

    // Detect features on this line
    const lineFeatures = analyzeLine(rawLine, lineNumber, claimed);
    allFeatures.push(...lineFeatures);
  }

  // Hardware-verified check: 32-bit mask passed to a warp-sync intrinsic is a
  // hard compile error on AMD (confirmed against real hipcc / gfx1100). This
  // runs across the whole source (needs to correlate a variable's declaration
  // with its later use) and adds higher-severity findings on top of the base
  // per-line warp_intrinsic detections above — it does not replace them.
  allFeatures.push(...checkMaskWidth(source));

  // Build summary
  const categories = {} as Record<FeatureCategory, number>;
  for (const f of allFeatures) {
    categories[f.category] = (categories[f.category] || 0) + 1;
  }

  const requiresManualReview = allFeatures.some(f => f.requiresManualReview);

  const summary: AnalysisSummary = {
    totalFeatures: allFeatures.length,
    requiresManualReview,
    categories,
  };

  return {
    features: allFeatures,
    summary,
    source: {
      totalLines: lines.length,
      fileName,
    },
  };
}

// ── Convenience helpers ──

/**
 * Get only the features that require manual review.
 */
export function featuresRequiringReview(features: DetectedFeature[]): DetectedFeature[] {
  return features.filter(f => f.requiresManualReview);
}

/**
 * Get features for a specific category.
 */
export function featuresByCategory(
  features: DetectedFeature[],
  category: FeatureCategory,
): DetectedFeature[] {
  return features.filter(f => f.category === category);
}

/**
 * Get the count of unique detected feature names.
 */
export function uniqueFeatureNames(features: DetectedFeature[]): string[] {
  return [...new Set(features.map(f => f.feature))];
}