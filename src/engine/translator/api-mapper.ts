import type { ApiMapping } from '../shared/types';

/**
 * Registry of CUDA → HIP API mappings.
 *
 * Each mapping defines the translation strategy between a CUDA API
 * function and its HIP equivalent.  Mappings are categorised by
 * confidence level so the report can flag manual-review cases.
 */
export const CUDA_TO_HIP_API_MAP: Record<string, ApiMapping> = {
  // ── Memory Management ──
  cudaMalloc: {
    cudaApi: 'cudaMalloc',
    hipApi: 'hipMalloc',
    mapping: 'direct',
    confidence: 'full',
    parameters: [
      { index: 0, cudaName: 'devPtr', hipName: 'ptr' },
      { index: 1, cudaName: 'size', hipName: 'size' },
    ],
  },
  cudaFree: {
    cudaApi: 'cudaFree',
    hipApi: 'hipFree',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaMemcpy: {
    cudaApi: 'cudaMemcpy',
    hipApi: 'hipMemcpy',
    mapping: 'direct',
    confidence: 'full',
    parameters: [
      { index: 0, cudaName: 'dst', hipName: 'dst' },
      { index: 1, cudaName: 'src', hipName: 'src' },
      { index: 2, cudaName: 'count', hipName: 'count' },
      { index: 3, cudaName: 'kind', hipName: 'kind' },
    ],
  },
  cudaMemset: {
    cudaApi: 'cudaMemset',
    hipApi: 'hipMemset',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaMallocManaged: {
    cudaApi: 'cudaMallocManaged',
    hipApi: 'hipMallocManaged',
    mapping: 'direct',
    confidence: 'full',
    notes: 'Available on AMD hardware with Linux kernel 5.7+',
  },

  // ── Stream & Event ──
  cudaStreamCreate: {
    cudaApi: 'cudaStreamCreate',
    hipApi: 'hipStreamCreate',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaStreamSynchronize: {
    cudaApi: 'cudaStreamSynchronize',
    hipApi: 'hipStreamSynchronize',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaEventCreate: {
    cudaApi: 'cudaEventCreate',
    hipApi: 'hipEventCreate',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaEventSynchronize: {
    cudaApi: 'cudaEventSynchronize',
    hipApi: 'hipEventSynchronize',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaEventElapsedTime: {
    cudaApi: 'cudaEventElapsedTime',
    hipApi: 'hipEventElapsedTime',
    mapping: 'direct',
    confidence: 'full',
  },

  // ── Device Management ──
  cudaGetDevice: {
    cudaApi: 'cudaGetDevice',
    hipApi: 'hipGetDevice',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaSetDevice: {
    cudaApi: 'cudaSetDevice',
    hipApi: 'hipSetDevice',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaDeviceSynchronize: {
    cudaApi: 'cudaDeviceSynchronize',
    hipApi: 'hipDeviceSynchronize',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaGetDeviceProperties: {
    cudaApi: 'cudaGetDeviceProperties',
    hipApi: 'hipGetDeviceProperties',
    mapping: 'direct',
    confidence: 'full',
  },

  // ─── Kernel Execution ──
  '<<<...>>>': {
    cudaApi: '<<<grid, block>>>',
    hipApi: '<<<grid, block>>>',
    mapping: 'direct',
    confidence: 'full',
    notes: 'Kernel launch syntax is identical in HIP',
  },

  // ── Error Handling ──
  cudaGetLastError: {
    cudaApi: 'cudaGetLastError',
    hipApi: 'hipGetLastError',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaPeekAtLastError: {
    cudaApi: 'cudaPeekAtLastError',
    hipApi: 'hipPeekAtLastError',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaError_t: {
    cudaApi: 'cudaError_t',
    hipApi: 'hipError_t',
    mapping: 'direct',
    confidence: 'full',
  },
  cudaSuccess: {
    cudaApi: 'cudaSuccess',
    hipApi: 'hipSuccess',
    mapping: 'direct',
    confidence: 'full',
  },

  // ── Device Attributes (adapted enums) ──
  cudaDevAttrMaxThreadsPerBlock: {
    cudaApi: 'cudaDevAttrMaxThreadsPerBlock',
    hipApi: 'hipDeviceAttributeMaxThreadsPerBlock',
    mapping: 'adapted',
    confidence: 'full',
  },
  cudaDevAttrMaxBlockDimX: {
    cudaApi: 'cudaDevAttrMaxBlockDimX',
    hipApi: 'hipDeviceAttributeMaxBlockDimX',
    mapping: 'adapted',
    confidence: 'full',
  },
};

/**
 * Look up the HIP equivalent for a given CUDA API symbol.
 *
 * @param cudaApi  The CUDA function or symbol name
 * @returns        The ApiMapping if known, undefined otherwise
 */
export function findApiMapping(cudaApi: string): ApiMapping | undefined {
  return CUDA_TO_HIP_API_MAP[cudaApi];
}

/**
 * Check whether a given symbol has a known HIP mapping.
 *
 * @param cudaApi  The CUDA function or symbol name
 * @returns        true if a mapping exists
 */
export function hasMapping(cudaApi: string): boolean {
  return cudaApi in CUDA_TO_HIP_API_MAP;
}