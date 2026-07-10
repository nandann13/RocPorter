import type {
  AstNode,
  TranslationResult,
  TranslateOptions,
  TranslationEntry,
  UnresolvedSymbol,
} from '../shared/types';
import { findApiMapping, hasMapping } from './api-mapper';
import type { ApiMapping } from '../shared/types';

/**
 * Translate a parsed CUDA AST into HIP source code.
 *
 * Performs deterministic CUDA → HIP translation by:
 * 1. Replacing known CUDA API calls with their HIP equivalents
 * 2. Converting CUDA type references to HIP types
 * 3. Translating built-in variable references (threadIdx, blockIdx, etc.)
 * 4. Collecting unresolved symbols for manual review
 *
 * @param ast      The parsed AST from parse()
 * @param options  Optional translation options
 * @returns        TranslationResult with HIP source and a translation map
 */
export function translateCudaToHip(
  ast: AstNode[],
  options?: TranslateOptions,
): TranslationResult {
  void options;

  const translationMap: TranslationEntry[] = [];
  const unresolvedSymbols: UnresolvedSymbol[] = [];

  // TODO: implement CUDA → HIP AST translation
  void ast;

  return {
    hipSource: '',
    translationMap,
    unresolvedSymbols,
    confidence: 'manual_review_required',
  };
}

/**
 * Get the appropriate HIP type for a given CUDA type.
 */
export function mapCudaTypeToHip(cudaType: string): string {
  const TYPE_MAP: Record<string, string> = {
    // Floating point
    float: 'float',
    double: 'double',
    'float2': 'float2',
    'float3': 'float3',
    'float4': 'float4',
    'double2': 'double2',
    // Integer
    int: 'int',
    'int2': 'int2',
    'int3': 'int3',
    'int4': 'int4',
    uint: 'unsigned int',
    'uint2': 'uint2',
    'uint3': 'uint3',
    'uint4': 'uint4',
    // CUDA-specific
    dim3: 'dim3',
    cudaError_t: 'hipError_t',
    cudaStream_t: 'hipStream_t',
    cudaEvent_t: 'hipEvent_t',
    cudaDeviceProp: 'hipDeviceProp_t',
  };

  return TYPE_MAP[cudaType] ?? cudaType;
}