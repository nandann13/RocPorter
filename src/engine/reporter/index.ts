/**
 * Reporter Module — Migration report generation.
 *
 * Aggregates results from the parser, analyzer, and translator
 * into a structured migration report.
 */

import type { AstNode, AnalysisResult, TranslationResult, MigrationReport, ReportOptions } from './types';
import { generateReport } from './report-generator';

/**
 * Generate a migration report from the pipeline results.
 *
 * @param source       The original CUDA source string
 * @param ast          The parsed AST
 * @param analysis     The analysis result from analyze()
 * @param translation  The translation result from translate()
 * @param options      Optional report formatting
 * @returns            A complete MigrationReport
 */
export function report(
  source: string,
  ast: AstNode[],
  analysis: AnalysisResult,
  translation: TranslationResult,
  options?: ReportOptions,
): MigrationReport {
  if (!source) {
    return {
      summary: {
        totalSymbols: 0,
        translated: 0,
        unresolved: 0,
        overallConfidence: 'manual_review_required',
      },
      sourceInfo: {
        fileName: 'unknown',
        language: 'cuda',
        totalLines: 0,
        detectedLibraries: [],
      },
      analysis,
      translation,
      issues: [],
    };
  }

  return generateReport(source, ast, analysis, translation, options);
}

export type { MigrationReport, ReportOptions } from './types';