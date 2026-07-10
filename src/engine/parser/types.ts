import type { AstNode, ParseResult, SourceRange } from '../shared/types';

/**
 * Parser-specific types for internal use within the parser module.
 */

/**
 * Internal parse context passed through recursive descent.
 */
export interface ParseContext {
  source: string;
  pos: number;
  line: number;
  column: number;
  ast: AstNode[];
  errors: ParseError[];
}

/**
 * Internal parse error (before being surfaced as a ReportIssue).
 */
export interface ParseError {
  message: string;
  range: SourceRange;
  code?: string;
}

/**
 * Token types recognised by the CUDA tokeniser.
 */
export type CudaTokenType =
  | 'keyword'
  | 'identifier'
  | 'punctuation'
  | 'string_literal'
  | 'numeric_literal'
  | 'comment'
  | 'preprocessor'
  | 'whitespace'
  | 'unknown';

export interface CudaToken {
  type: CudaTokenType;
  value: string;
  range: SourceRange;
}