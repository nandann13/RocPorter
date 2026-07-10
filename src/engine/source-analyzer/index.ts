/**
 * Source Analyzer Module — static CUDA source analysis.
 *
 * Completely independent of the translation engine.
 * Detects CUDA patterns in raw source text without modifying output.
 * New detection rules can be added in patterns.ts without touching translation.
 */

export { analyzeSource, analyzeLine, featuresRequiringReview, featuresByCategory, uniqueFeatureNames } from './feature-detector';
export { ALL_PATTERNS, PATTERN_COUNT } from './patterns';
export type { DetectionPattern } from './patterns';
export type { DetectedFeature, FeatureCategory, Severity, SourceAnalysisResult, AnalysisSummary } from './types';