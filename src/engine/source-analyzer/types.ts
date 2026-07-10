/**
 * Types for the static CUDA source analysis engine.
 *
 * The analyzer operates on raw source text (line-by-line) and is
 * completely independent of the translation engine.  New detection
 * rules can be added without modifying any translation logic.
 */

/** Categories of CUDA features the analyzer can detect */
export type FeatureCategory =
  | 'runtime_api'
  | 'memory_api'
  | 'stream'
  | 'event'
  | 'kernel_launch'
  | 'device_attribute'
  | 'shared_memory'
  | 'dynamic_shared_memory'
  | 'atomic_operation'
  | 'warp_intrinsic'
  | 'cooperative_group'
  | 'cuda_graph'
  | 'device_curand'
  | 'host_curand'
  | 'cublas'
  | 'cudnn'
  | 'tensorrt'
  | 'wmma'
  | 'texture_reference'
  | 'include_directive'
  | 'macro_definition';

/** Severity levels for detected features */
export type Severity = 'info' | 'warning' | 'error';

/** A single detected CUDA feature with its analysis metadata */
export interface DetectedFeature {
  /** Human-readable name of the detected feature (e.g. "cudaMalloc", "__shfl_sync") */
  feature: string;
  /** Category the feature belongs to */
  category: FeatureCategory;
  /** 1-based line number where the feature was found */
  line: number;
  /** The exact source text that matched */
  match: string;
  /** Severity of this feature for migration purposes */
  severity: Severity;
  /** Whether this feature requires manual developer review for a correct migration */
  requiresManualReview: boolean;
  /** Optional suggestion for the HIP/ROCm equivalent */
  suggestion?: string;
}

/** Summary statistics for an analysis run */
export interface AnalysisSummary {
  totalFeatures: number;
  requiresManualReview: boolean;
  categories: Record<FeatureCategory, number>;
}

/** Complete result of analyzing a CUDA source string */
export interface SourceAnalysisResult {
  features: DetectedFeature[];
  summary: AnalysisSummary;
  source: {
    totalLines: number;
    fileName?: string;
  };
}