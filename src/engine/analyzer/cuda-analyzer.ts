/**
 * CUDA usage analysis.
 *
 * Walks the AST to detect CUDA features: kernel launches, memory operations,
 * atomics, synchronisation, texture ops, etc.
 *
 * This module provides both the individual analysis pass (cudaFeatureDetection)
 * and the full pipeline function (analyzeCuda) that runs all passes and produces
 * a structured AnalysisResult consumed by the downstream migration pipeline.
 */

import type { AstNode, AnalysisResult, DetectedFeature, DetectedLibrary, CompatibilityIssue } from '../shared/types';
import type { AnalysisPass, AnalysisPassContext } from './types';

export const cudaFeatureDetection: AnalysisPass = {
  name: 'cuda-feature-detection',
  description: 'Detects CUDA feature usage patterns in the AST',
  run(_context: AnalysisPassContext) {
    // TODO: Walk the AST and detect CUDA features
  },
};

/**
 * Run the full analysis pipeline over a parsed CUDA AST.
 *
 * Executes all registered analysis passes (CUDA feature detection,
 * library detection, compatibility checking) and aggregates their
 * results into a single AnalysisResult.
 *
 * @param ast  The parsed AST from parse()
 * @returns    An AnalysisResult with detected features, libraries, and issues
 */
export function analyzeCuda(ast: AstNode[]): AnalysisResult {
  const languageFeatures: DetectedFeature[] = [];
  const nvidiaLibraries: DetectedLibrary[] = [];
  const compatibilityIssues: CompatibilityIssue[] = [];

  const context: AnalysisPassContext = {
    ast,
    features: languageFeatures,
    libraries: nvidiaLibraries,
    issues: compatibilityIssues,
  };

  // Run each analysis pass over the AST
  cudaFeatureDetection.run(context);

  // Count kernel definitions in the AST
  const kernelCount = ast.filter(
    (n): n is AstNode & { nodeType: 'kernel_definition' } =>
      (n as { nodeType?: string }).nodeType === 'kernel_definition',
  ).length;

  // Determine total lines from the AST source ranges
  let totalLines = 0;
  for (const node of ast) {
    if (node.range.end.line > totalLines) {
      totalLines = node.range.end.line;
    }
  }

  return {
    languageFeatures,
    nvidiaLibraries,
    compatibilityIssues,
    kernelCount,
    totalLines,
  };
}