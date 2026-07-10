/**
 * Analyzer Module — Static analysis & compatibility checks.
 *
 * Walks the AST to detect CUDA usage patterns, NVIDIA library dependencies,
 * and potential compatibility issues with AMD ROCm.
 */

import type { AstNode, AnalysisResult, AnalyzeOptions } from '../shared/types';
import { analyzeCuda } from './cuda-analyzer';

export type { AnalysisResult, AnalyzeOptions };
export { analyzeCuda as analyze };

// Re-export analysis passes so they can be registered externally
export { cudaFeatureDetection } from './cuda-analyzer';
export { libraryDetection } from './library-detector';
export { compatibilityCheck } from './compatibility-checker';