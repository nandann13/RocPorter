/**
 * Resolves `#include` directives against provided paths.
 * Detects NVIDIA headers and maps them to ROCm equivalents where possible.
 */

import type { ResolvedInclude } from '../shared/types';

/** Known NVIDIA headers and their ROCm equivalents. */
export const NVIDIA_HEADERS: Record<string, string | null> = {
  'cuda_runtime.h': 'hip/hip_runtime.h',
  'cuda_runtime_api.h': 'hip/hip_runtime_api.h',
  'cuda.h': 'hip/hip_runtime_api.h',
  'device_launch_parameters.h': null, // No direct equivalent
  'cuda_texture_types.h': null,
  'cuda_gl_interop.h': null,
  'cuda_profiler_api.h': 'hip/hip_profiler_api.h',
  'cooperative_groups.h': 'hip/hip_cooperative_groups.h',
  'curand.h': 'hiprand/hiprand.h',
  'cublas_v2.h': 'rocblas/rocblas.h',
  'cufft.h': 'hipfft/hipfft.h',
  'cudnn.h': 'miopen/miopen.h',
  'thrust/*': 'rocprim/rocprim.h',
};

export function resolveInclude(
  directive: string,
  _includePaths?: string[]
): ResolvedInclude {
  // TODO: Implement include resolution
  const header = directive.replace(/^#include\s*[<"]/, '').replace(/[>"]$/, '');
  const isNvidia = header.startsWith('cuda') || header.startsWith('cublas') || header.startsWith('cufft');

  return {
    original: directive,
    resolvedPath: undefined,
    isNvidiaHeader: isNvidia,
  };
}