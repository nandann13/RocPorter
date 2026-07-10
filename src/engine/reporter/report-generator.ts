import type {
  AstNode,
  AnalysisResult,
  TranslationResult,
  MigrationReport,
  ReportOptions,
  ReportIssue,
} from '../shared/types';

/**
 * Generate a comprehensive migration report from the results
 * of analysis and translation.
 *
 * @param source       The original source string
 * @param ast          The parsed AST
 * @param analysis     The analysis result from analyze()
 * @param translation  The translation result from translate()
 * @param options      Optional report formatting options
 * @returns            A complete MigrationReport
 */
export function generateReport(
  source: string,
  ast: AstNode[],
  analysis: AnalysisResult,
  translation: TranslationResult,
  options?: ReportOptions,
): MigrationReport {
  void options;

  const totalLines = source ? source.split('\n').length : 0;
  const detectedLibraries = analysis.nvidiaLibraries.map((lib) => lib.library);

  const unresolvedCount = translation.unresolvedSymbols.length;
  const totalSymbols =
    translation.translationMap.length + unresolvedCount;

  return {
    summary: {
      totalSymbols,
      translated: translation.translationMap.length,
      unresolved: unresolvedCount,
      overallConfidence: translation.confidence,
    },
    sourceInfo: {
      fileName: options?.format === 'detailed' ? 'source.cu' : 'untitled',
      language: 'cuda',
      totalLines,
      detectedLibraries,
    },
    analysis,
    translation,
    issues: collectIssues(analysis, translation),
  };
}

/**
 * Collate issues from analysis and translation into a unified list.
 */
function collectIssues(
  analysis: AnalysisResult,
  translation: TranslationResult,
): ReportIssue[] {
  const issues: ReportIssue[] = [];

  // Compatibility issues from analysis → report issues
  for (const compat of analysis.compatibilityIssues) {
    issues.push({
      severity: compat.severity,
      stage: 'analyze',
      message: compat.message,
      location: compat.location,
      suggestion: compat.suggestion,
    });
  }

  // Unresolved symbols from translation → report issues
  for (const unresolved of translation.unresolvedSymbols) {
    issues.push({
      severity: 'warning',
      stage: 'translate',
      message: `Unresolved symbol: ${unresolved.symbol}`,
      location: unresolved.locations[0],
      suggestion: unresolved.suggestion,
    });
  }

  return issues;
}