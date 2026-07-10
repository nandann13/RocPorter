/**
 * Types for the deterministic CUDA → HIP translation engine.
 *
 * Every transformation is rule-based with no AI/LLM involvement.
 * The engine works at the source-text level (line-by-line), not on an AST.
 */

/** Categories of translation transformations */
export type Category =
  | 'runtime_api'
  | 'header'
  | 'type'
  | 'kernel_launch'
  | 'device_library';

/** A single recorded transformation */
export interface TranslationRecord {
  original: string;
  replacement: string;
  line: number;
  category: Category;
}

/** A symbol that could not be resolved to a deterministic HIP equivalent */
export interface UnresolvedSymbol {
  symbol: string;
  line: number;
  reason: string;
}

/** Final result of translating a CUDA source string */
export interface TranslateResult {
  translatedSource: string;
  transformations: TranslationRecord[];
  unresolved: UnresolvedSymbol[];
}

/** A direct CUDA → HIP symbol mapping */
export interface SymbolMapping {
  cuda: string;
  hip: string;
}

/** A CUDA header → HIP header mapping */
export interface HeaderMapping {
  cuda: string;
  hip: string;
}

/** Information extracted from a kernel launch pattern */
export interface KernelLaunchInfo {
  kernelName: string;
  gridDim: string;
  blockDim: string;
  sharedMem: string | null;
  stream: string | null;
  args: string[];
  startLine: number;
  endLine: number;
  fullMatch: string;
}