/**
 * Translator Module — CUDA → HIP source translation.
 *
 * Converts a parsed CUDA AST into equivalent HIP source code
 * using deterministic mappings and a rule-based approach.
 */

import type { AstNode, TranslationResult, TranslateOptions } from './types';
import { translateCudaToHip } from './cuda-to-hip';
import { CUDA_TO_HIP_API_MAP, findApiMapping, hasMapping } from './api-mapper';

/**
 * Translate parsed CUDA AST nodes into HIP source code.
 *
 * @param ast     The parsed AST from parse()
 * @param options Optional translation options
 * @returns       TranslationResult with HIP source and metadata
 */
export function translate(
  ast: AstNode[],
  options?: TranslateOptions,
): TranslationResult {
  // Guard: empty AST
  if (!ast || ast.length === 0) {
    return {
      hipSource: '',
      translationMap: [],
      unresolvedSymbols: [],
      confidence: 'manual_review_required',
    };
  }

  return translateCudaToHip(ast, options);
}

export type { TranslationResult, TranslateOptions } from './types';
export { CUDA_TO_HIP_API_MAP, findApiMapping, hasMapping };