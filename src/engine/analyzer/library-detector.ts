/**
 * NVIDIA library detection.
 *
 * Scans includes and API calls to detect NVIDIA libraries and maps them
 * to ROCm equivalents.
 */

import type { DetectedLibrary } from '../shared/types';
import type { AnalysisPass, AnalysisPassContext } from './types';

/** Known NVIDIA libraries and their ROCm equivalents. */
export const NVIDIA_LIBRARY_MAP: Record<string, string> = {
  cublas: 'rocBLAS',
  cusparse: 'rocSPARSE',
  cusolver: 'rocSOLVER',
  cufft: 'rocFFT',
  curand: 'rocRAND',
  cudnn: 'MIOpen',
  cudart: 'HIP',
  thrust: 'rocThrust',
  cub: 'rocPRIM',
  nvcc: 'hipcc',
  nvtx: 'roctracer',
};

export const libraryDetection: AnalysisPass = {
  name: 'library-detection',
  description: 'Detects NVIDIA library dependencies and maps to ROCm equivalents',
  run(_context: AnalysisPassContext) {
    // TODO: Walk includes and function calls to detect libraries
  },
};