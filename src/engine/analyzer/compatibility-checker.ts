/**
 * AMD ROCm compatibility checking.
 *
 * Checks for CUDA features with known AMD incompatibilities:
 * texture objects, dynamic parallelism, CUDA graphs, PTX inline assembly,
 * warp-level primitives, etc.
 */

import type { AnalysisPass, AnalysisPassContext } from './types';

/** CUDA features with known AMD incompatibilities. */
export const INCOMPATIBLE_FEATURES: string[] = [
  'dynamic_parallelism',
  'cuda_graphs',
  'ptx_inline_assembly',
  'texture_objects',
  'surface_memory',
  'warp_shuffle',
  'independent_thread_scheduling',
  'cuda_ipc',
  'nvlink_specific',
];

export const compatibilityCheck: AnalysisPass = {
  name: 'compatibility-check',
  description: 'Checks CUDA features for known AMD ROCm incompatibilities',
  run(_context: AnalysisPassContext) {
    // TODO: Walk AST and flag incompatible features
  },
};