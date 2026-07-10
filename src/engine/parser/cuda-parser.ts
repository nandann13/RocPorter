/**
 * Core CUDA syntax parser.
 *
 * Produces AST nodes for kernels, function calls, variable declarations,
 * memory operations, synchronisation, and type references.
 *
 * Designed to be structurally lenient — returns partial ASTs on error
 * rather than aborting.
 */

import type { AstNode, ParseResult, ParseOptions } from '../shared/types';
import type { ParseContext } from './types';

export function parseCuda(source: string, _options?: ParseOptions): ParseResult {
  // TODO: Implement CUDA parsing
  const ctx: ParseContext = {
    source,
    pos: 0,
    line: 1,
    column: 1,
    ast: [],
    errors: [],
  };

  return {
    ast: ctx.ast,
    errors: ctx.errors.map((e) => ({
      message: e.message,
      location: e.range,
      code: e.code,
    })),
    includes: [],
  };
}