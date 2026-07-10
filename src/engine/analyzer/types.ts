/**
 * Analyzer-specific types for internal use within the analyzer module.
 */

/**
 * A single analysis pass that operates over the AST.
 * New passes can be added by implementing this interface.
 */
export interface AnalysisPass {
  name: string;
  description: string;
  run(context: AnalysisPassContext): void;
}

export interface AnalysisPassContext {
  ast: import('../shared/types').AstNode[];
  features: import('../shared/types').DetectedFeature[];
  libraries: import('../shared/types').DetectedLibrary[];
  issues: import('../shared/types').CompatibilityIssue[];
}