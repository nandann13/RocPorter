/**
 * RocPorter Engine — CUDA → AMD ROCm migration orchestrator.
 *
 * Entry point for the migration pipeline.  Coordinates the four engine
 * modules in strict sequential order:
 *   1. Parse   — convert CUDA source → AST
 *   2. Analyze — detect CUDA features, libraries, compatibility issues
 *   3. Translate — convert AST → HIP source
 *   4. Report  — aggregate results into a migration report
 *
 * Also exports the deterministic source-level translation engine
 * (src/engine/translator.ts, mappings.ts, libraryMappings.ts, parser.ts)
 * which works on raw source text rather than an AST.
 */

import { parse } from './parser/index';
import { analyze } from './analyzer/index';
import { translate as translateAst } from './translator/index';
import { report } from './reporter/index';
import {
  EngineError,
  EmptyInputError,
  BinaryInputError,
  InternalError,
  isBinaryInput,
} from './shared';

// ── Static Source Analyzer (pattern-based, independent of AST pipeline) ──
import {
  analyzeSource,
  analyzeLine,
  featuresRequiringReview,
  featuresByCategory,
  uniqueFeatureNames,
  ALL_PATTERNS,
  PATTERN_COUNT,
} from './source-analyzer';
import type {
  DetectedFeature as PatternFeature,
  FeatureCategory,
  Severity as PatternSeverity,
  SourceAnalysisResult,
  AnalysisSummary,
  DetectionPattern,
} from './source-analyzer';

export type {
  // Shared
  SourceLocation,
  SourceRange,
  AstNode,
  ParseResult,
  ParseOptions,
  AnalysisResult,
  AnalyzeOptions,
  TranslationResult,
  TranslateOptions,
  MigrationReport,
  ReportOptions,
  DetectedFeature,
  DetectedLibrary,
  CompatibilityIssue,
  ReportIssue,
  ApiMapping,
} from './shared';

export type {
  EngineError,
  ErrorCode,
} from './shared/errors';

export {
  EngineError,
  EmptyInputError,
  BinaryInputError,
  InternalError,
  isBinaryInput,
};

export {
  parse,
  analyze,
  translateAst as translate,
  report,
};

// ── Deterministic Source-Level Translation Engine ──

export {
  translateCudaSource,
  translateCudaSource as translateSource,
} from './translator';

export type {
  TranslateResult,
  TranslationRecord,
  UnresolvedSymbol,
  Category,
  SymbolMapping,
  HeaderMapping,
  KernelLaunchInfo,
} from './types';

export {
  RUNTIME_API_MAP,
  DRIVER_API_MAP,
  HEADER_MAP,
  lookupRuntimeApi,
  lookupDriverApi,
  lookupAnyApi,
  lookupHeader,
  isCudaRuntimeSymbol,
  isCudaDriverSymbol,
  CUDA_IDENTIFIER_RE,
  CUDA_DRIVER_API_RE,
} from './mappings';

export {
  CURAND_MAP,
  ALL_LIBRARY_MAPS,
  lookupLibrarySymbol,
  isLibrarySymbol,
} from './libraryMappings';

export {
  extractInclude,
  extractKernelLaunch,
  findAllCudaIdentifiers,
  splitSource,
} from './parser';

export type {
  IncludeInfo,
  IdentifierMatch,
} from './parser';

// ── Static Source Analyzer (pattern-based) ──

export {
  analyzeSource,
  analyzeLine,
  featuresRequiringReview,
  featuresByCategory,
  uniqueFeatureNames,
  ALL_PATTERNS,
  PATTERN_COUNT,
};

export type {
  /** Pattern-based detected feature (alias to avoid collision with AST DetectedFeature) */
  PatternFeature,
  FeatureCategory,
  PatternSeverity,
  SourceAnalysisResult,
  AnalysisSummary as PatternAnalysisSummary,
  DetectionPattern,
};

// ── Migration Intelligence Engine ──

import { generateMigrationAssessment } from './migrationEngine';
import type {
  MigrationAssessment,
  MigrationDifficulty,
  MigrationDifficultyLabel,
  RocmReadiness,
  RocmReadinessCategory,
  RoadmapStep as EngineRoadmapStep,
  ManualReviewItem,
  CompatibilitySummary,
  DifficultyBreakdownItem,
} from './migrationEngine';

export { generateMigrationAssessment };

export type {
  MigrationAssessment,
  MigrationDifficulty,
  MigrationDifficultyLabel,
  RocmReadiness,
  RocmReadinessCategory,
  EngineRoadmapStep,
  ManualReviewItem,
  CompatibilitySummary,
  DifficultyBreakdownItem,
};

// ── Report Generator ──

import { generateReport } from './reportGenerator';
import type {
  DeveloperReport,
  MigrationSummary,
  RuntimeApiItem,
  LibraryMigrationItem,
  AmdCompatibilityItem,
  CodeChangeItem,
  FixupHint,
  RoadmapStep as ReportRoadmapStep,
} from './reportGenerator';

export { generateReport };

export type {
  DeveloperReport,
  MigrationSummary,
  RuntimeApiItem,
  LibraryMigrationItem,
  AmdCompatibilityItem,
  CodeChangeItem,
  FixupHint,
  ReportRoadmapStep as RoadmapStep,
};

/**
 * Run the full CUDA → ROCm migration pipeline.
 *
 * @param source  Raw CUDA source code as a string
 * @returns       A complete MigrationReport
 * @throws        EngineError on fatal (empty / binary) input
 */
export function migrate(source: string): import('./shared/types').MigrationReport {
  // ── Input validation ──
  if (!source || source.trim().length === 0) {
    throw new EmptyInputError();
  }
  if (isBinaryInput(source)) {
    throw new BinaryInputError();
  }

  // ── Pipeline (sequential) ──
  const parsed = parse(source);
  const analysis = analyze(parsed.ast);
  const translation = translateAst(parsed.ast);
  const migrationReport = report(source, parsed.ast, analysis, translation);

  return migrationReport;
}