/**
 * Regex patterns for detecting CUDA features in source text.
 *
 * Each pattern is associated with a category, severity, and manual-review flag.
 * Patterns are ordered by specificity (more specific / longer identifiers first)
 * to avoid false-positive partial matches.
 */

import type { FeatureCategory, Severity } from './types';

export interface DetectionPattern {
  /** Label shown in analysis output */
  name: string;
  /** Compiled regex to match against a line of source */
  regex: RegExp;
  /** Category for grouping / summary */
  category: FeatureCategory;
  /** Severity of this feature */
  severity: Severity;
  /** True if this feature has no direct / complete HIP equivalent */
  requiresManualReview: boolean;
  /** Optional suggestion for migration */
  suggestion?: string;
}

// ── Helpers ──

/** Build word-boundary regex for an exact symbol match (e.g. cudaMalloc) */
function symbol(name: string): RegExp {
  return new RegExp(`\\b${name}\\b`, 'g');
}

/** Build prefix-based regex for matching many APIs with a common prefix */
function prefix(prefix: string): RegExp {
  return new RegExp(`\\b${prefix}[A-Za-z0-9_]*\\b`, 'g');
}

// ── Memory API Patterns ──

const MEMORY_API_PATTERNS: DetectionPattern[] = [
  // Order by specificity (longer names first)
  { name: 'cudaMallocManaged',       regex: symbol('cudaMallocManaged'),       category: 'memory_api', severity: 'warning', requiresManualReview: false, suggestion: 'hipMallocManaged' },
  { name: 'cudaMallocPitch',         regex: symbol('cudaMallocPitch'),         category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMallocPitch' },
  { name: 'cudaMalloc3D',            regex: symbol('cudaMalloc3D'),            category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMalloc3D' },
  { name: 'cudaMalloc3DArray',       regex: symbol('cudaMalloc3DArray'),       category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMalloc3DArray' },
  { name: 'cudaMallocMipmappedArray',regex: symbol('cudaMallocMipmappedArray'),category: 'memory_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipMallocMipmappedArray (check API compatibility)' },
  { name: 'cudaMallocHost',          regex: symbol('cudaMallocHost'),          category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipHostMalloc' },
  { name: 'cudaMallocAsync',         regex: symbol('cudaMallocAsync'),         category: 'memory_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipMallocAsync (ROCm 5.3+)' },
  { name: 'cudaMalloc',              regex: symbol('cudaMalloc'),              category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMalloc' },
  { name: 'cudaFreeAsync',           regex: symbol('cudaFreeAsync'),           category: 'memory_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipFreeAsync (ROCm 5.3+)' },
  { name: 'cudaFree',                regex: symbol('cudaFree'),                category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipFree' },
  { name: 'cudaFreeHost',            regex: symbol('cudaFreeHost'),            category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipHostFree' },
  { name: 'cudaMemcpy2D',            regex: symbol('cudaMemcpy2D'),            category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemcpy2D' },
  { name: 'cudaMemcpy2DAsync',       regex: symbol('cudaMemcpy2DAsync'),       category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemcpy2DAsync' },
  { name: 'cudaMemcpy3D',            regex: symbol('cudaMemcpy3D'),            category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemcpy3D' },
  { name: 'cudaMemcpyAsync',         regex: symbol('cudaMemcpyAsync'),         category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemcpyAsync' },
  { name: 'cudaMemcpyFromSymbol',    regex: symbol('cudaMemcpyFromSymbol'),    category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemcpyFromSymbol' },
  { name: 'cudaMemcpyToSymbol',      regex: symbol('cudaMemcpyToSymbol'),      category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemcpyToSymbol' },
  { name: 'cudaMemcpyPeer',          regex: symbol('cudaMemcpyPeer'),          category: 'memory_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipMemcpyPeer (check peer access support)' },
  { name: 'cudaMemcpyPeerAsync',     regex: symbol('cudaMemcpyPeerAsync'),     category: 'memory_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipMemcpyPeerAsync' },
  { name: 'cudaMemcpy',              regex: symbol('cudaMemcpy'),              category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemcpy' },
  { name: 'cudaMemset2D',            regex: symbol('cudaMemset2D'),            category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemset2D' },
  { name: 'cudaMemset2DAsync',       regex: symbol('cudaMemset2DAsync'),       category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemset2DAsync' },
  { name: 'cudaMemset3D',            regex: symbol('cudaMemset3D'),            category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemset3D' },
  { name: 'cudaMemsetAsync',         regex: symbol('cudaMemsetAsync'),         category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemsetAsync' },
  { name: 'cudaMemset',              regex: symbol('cudaMemset'),              category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipMemset' },
  { name: 'cudaMemAdvise',           regex: symbol('cudaMemAdvise'),           category: 'memory_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipMemAdvise (check NUMA-aware support)' },
  { name: 'cudaMemPrefetchAsync',    regex: symbol('cudaMemPrefetchAsync'),    category: 'memory_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipMemPrefetchAsync (ROCm 4.5+)' },
  { name: 'cudaHostAlloc',           regex: symbol('cudaHostAlloc'),           category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipHostAlloc' },
  { name: 'cudaHostRegister',        regex: symbol('cudaHostRegister'),        category: 'memory_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipHostRegister' },
  { name: 'cudaHostUnregister',      regex: symbol('cudaHostUnregister'),      category: 'memory_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipHostUnregister' },
  { name: 'cudaHostGetDevicePointer',regex: symbol('cudaHostGetDevicePointer'),category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipHostGetDevicePointer' },
  { name: 'cudaHostGetFlags',        regex: symbol('cudaHostGetFlags'),        category: 'memory_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipHostGetFlags' },
];

// ── Stream Patterns ──

const STREAM_PATTERNS: DetectionPattern[] = [
  { name: 'cudaStreamCreateWithFlags',  regex: symbol('cudaStreamCreateWithFlags'),  category: 'stream', severity: 'info',  requiresManualReview: false, suggestion: 'hipStreamCreateWithFlags' },
  { name: 'cudaStreamCreateWithPriority',regex: symbol('cudaStreamCreateWithPriority'),category: 'stream', severity: 'info',requiresManualReview: false, suggestion: 'hipStreamCreateWithPriority' },
  { name: 'cudaStreamCreate',           regex: symbol('cudaStreamCreate'),           category: 'stream', severity: 'info',    requiresManualReview: false, suggestion: 'hipStreamCreate' },
  { name: 'cudaStreamDestroy',          regex: symbol('cudaStreamDestroy'),          category: 'stream', severity: 'info',    requiresManualReview: false, suggestion: 'hipStreamDestroy' },
  { name: 'cudaStreamSynchronize',      regex: symbol('cudaStreamSynchronize'),      category: 'stream', severity: 'info',    requiresManualReview: false, suggestion: 'hipStreamSynchronize' },
  { name: 'cudaStreamWaitEvent',        regex: symbol('cudaStreamWaitEvent'),        category: 'stream', severity: 'info',    requiresManualReview: false, suggestion: 'hipStreamWaitEvent' },
  { name: 'cudaStreamAddCallback',      regex: symbol('cudaStreamAddCallback'),      category: 'stream', severity: 'warning', requiresManualReview: true,  suggestion: 'hipStreamAddCallback (check callback semantics)' },
  { name: 'cudaStreamQuery',            regex: symbol('cudaStreamQuery'),            category: 'stream', severity: 'info',    requiresManualReview: false, suggestion: 'hipStreamQuery' },
  { name: 'cudaStreamGetFlags',         regex: symbol('cudaStreamGetFlags'),         category: 'stream', severity: 'info',    requiresManualReview: false, suggestion: 'hipStreamGetFlags' },
  { name: 'cudaStreamGetPriority',      regex: symbol('cudaStreamGetPriority'),      category: 'stream', severity: 'info',    requiresManualReview: false, suggestion: 'hipStreamGetPriority' },
  { name: 'cudaStreamAttachMemAsync',   regex: symbol('cudaStreamAttachMemAsync'),   category: 'stream', severity: 'warning', requiresManualReview: true,  suggestion: 'hipStreamAttachMemAsync (check managed memory support)' },
];

// ── Event Patterns ──

const EVENT_PATTERNS: DetectionPattern[] = [
  { name: 'cudaEventCreateWithFlags', regex: symbol('cudaEventCreateWithFlags'), category: 'event', severity: 'info',  requiresManualReview: false, suggestion: 'hipEventCreateWithFlags' },
  { name: 'cudaEventCreate',          regex: symbol('cudaEventCreate'),          category: 'event', severity: 'info',    requiresManualReview: false, suggestion: 'hipEventCreate' },
  { name: 'cudaEventDestroy',         regex: symbol('cudaEventDestroy'),         category: 'event', severity: 'info',    requiresManualReview: false, suggestion: 'hipEventDestroy' },
  { name: 'cudaEventRecord',          regex: symbol('cudaEventRecord'),          category: 'event', severity: 'info',    requiresManualReview: false, suggestion: 'hipEventRecord' },
  { name: 'cudaEventSynchronize',     regex: symbol('cudaEventSynchronize'),     category: 'event', severity: 'info',    requiresManualReview: false, suggestion: 'hipEventSynchronize' },
  { name: 'cudaEventElapsedTime',     regex: symbol('cudaEventElapsedTime'),     category: 'event', severity: 'info',    requiresManualReview: false, suggestion: 'hipEventElapsedTime' },
  { name: 'cudaEventQuery',           regex: symbol('cudaEventQuery'),           category: 'event', severity: 'info',    requiresManualReview: false, suggestion: 'hipEventQuery' },
];

// ── Device Attribute Patterns ──

const DEVICE_ATTRIBUTE_PATTERNS: DetectionPattern[] = [
  { name: '__global__',       regex: /\b__global__\b/g,       category: 'device_attribute', severity: 'info',  requiresManualReview: false, suggestion: '__global__ (same in HIP)' },
  { name: '__device__',       regex: /\b__device__\b/g,       category: 'device_attribute', severity: 'info',  requiresManualReview: false, suggestion: '__device__ (same in HIP)' },
  { name: '__host__',         regex: /\b__host__\b/g,         category: 'device_attribute', severity: 'info',  requiresManualReview: false, suggestion: '__host__ (same in HIP)' },
  { name: '__shared__',       regex: /\b__shared__\b/g,       category: 'device_attribute', severity: 'info',  requiresManualReview: false, suggestion: '__shared__ (same in HIP)' },
  { name: '__constant__',     regex: /\b__constant__\b/g,     category: 'device_attribute', severity: 'info',  requiresManualReview: false, suggestion: '__constant__ (same in HIP)' },
  { name: '__launch_bounds__',regex: /\b__launch_bounds__\s*\(/g, category: 'device_attribute', severity: 'info', requiresManualReview: false, suggestion: '__launch_bounds__ (same in HIP)' },
  { name: '__noinline__',     regex: /\b__noinline__\b/g,     category: 'device_attribute', severity: 'info',  requiresManualReview: false, suggestion: '__noinline__ (same in HIP)' },
];

// ── Atomic Operation Patterns ──

const ATOMIC_PATTERNS: DetectionPattern[] = [
  { name: 'atomicAdd_system',  regex: symbol('atomicAdd_system'),  category: 'atomic_operation', severity: 'warning', requiresManualReview: true,  suggestion: 'HIP atomicAdd_system (check system-scope support)' },
  { name: 'atomicSub_system',  regex: symbol('atomicSub_system'),  category: 'atomic_operation', severity: 'warning', requiresManualReview: true,  suggestion: 'HIP atomicSub_system' },
  { name: 'atomicCAS_system',  regex: symbol('atomicCAS_system'),  category: 'atomic_operation', severity: 'warning', requiresManualReview: true,  suggestion: 'HIP atomicCAS_system' },
  { name: 'atomicExch_system', regex: symbol('atomicExch_system'), category: 'atomic_operation', severity: 'warning', requiresManualReview: true,  suggestion: 'HIP atomicExch_system' },
  { name: 'atomicMin_system',  regex: symbol('atomicMin_system'),  category: 'atomic_operation', severity: 'warning', requiresManualReview: true,  suggestion: 'HIP atomicMin_system' },
  { name: 'atomicMax_system',  regex: symbol('atomicMax_system'),  category: 'atomic_operation', severity: 'warning', requiresManualReview: true,  suggestion: 'HIP atomicMax_system' },
  { name: 'atomicAnd_system',  regex: symbol('atomicAnd_system'),  category: 'atomic_operation', severity: 'warning', requiresManualReview: true,  suggestion: 'HIP atomicAnd_system' },
  { name: 'atomicOr_system',   regex: symbol('atomicOr_system'),   category: 'atomic_operation', severity: 'warning', requiresManualReview: true,  suggestion: 'HIP atomicOr_system' },
  { name: 'atomicXor_system',  regex: symbol('atomicXor_system'),  category: 'atomic_operation', severity: 'warning', requiresManualReview: true,  suggestion: 'HIP atomicXor_system' },
  { name: 'atomicAdd',         regex: symbol('atomicAdd'),         category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicAdd (same in HIP)' },
  { name: 'atomicSub',         regex: symbol('atomicSub'),         category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicSub (same in HIP)' },
  { name: 'atomicExch',        regex: symbol('atomicExch'),        category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicExch (same in HIP)' },
  { name: 'atomicMin',         regex: symbol('atomicMin'),         category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicMin (same in HIP)' },
  { name: 'atomicMax',         regex: symbol('atomicMax'),         category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicMax (same in HIP)' },
  { name: 'atomicInc',         regex: symbol('atomicInc'),         category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicInc (same in HIP)' },
  { name: 'atomicDec',         regex: symbol('atomicDec'),         category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicDec (same in HIP)' },
  { name: 'atomicCAS',         regex: symbol('atomicCAS'),         category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicCAS (same in HIP)' },
  { name: 'atomicAnd',         regex: symbol('atomicAnd'),         category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicAnd (same in HIP)' },
  { name: 'atomicOr',          regex: symbol('atomicOr'),          category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicOr (same in HIP)' },
  { name: 'atomicXor',         regex: symbol('atomicXor'),         category: 'atomic_operation', severity: 'info',    requiresManualReview: false, suggestion: 'atomicXor (same in HIP)' },
];

// ── Warp-Level Intrinsic Patterns ──

const WARP_INTRINSIC_PATTERNS: DetectionPattern[] = [
  { name: '__shfl_down_sync', regex: symbol('__shfl_down_sync'), category: 'warp_intrinsic', severity: 'warning', requiresManualReview: true,  suggestion: '__shfl_down_sync (same in HIP, but verify warp size)' },
  { name: '__shfl_up_sync',   regex: symbol('__shfl_up_sync'),   category: 'warp_intrinsic', severity: 'warning', requiresManualReview: true,  suggestion: '__shfl_up_sync (same in HIP, but verify warp size)' },
  { name: '__shfl_xor_sync',  regex: symbol('__shfl_xor_sync'),  category: 'warp_intrinsic', severity: 'warning', requiresManualReview: true,  suggestion: '__shfl_xor_sync (same in HIP, but verify warp size)' },
  { name: '__shfl_sync',      regex: symbol('__shfl_sync'),      category: 'warp_intrinsic', severity: 'warning', requiresManualReview: true,  suggestion: '__shfl_sync (same in HIP, but verify warp size)' },
  { name: '__ballot_sync',    regex: symbol('__ballot_sync'),    category: 'warp_intrinsic', severity: 'warning', requiresManualReview: true,  suggestion: '__ballot_sync (same in HIP, but verify warp size)' },
  { name: '__any_sync',       regex: symbol('__any_sync'),       category: 'warp_intrinsic', severity: 'warning', requiresManualReview: true,  suggestion: '__any_sync (same in HIP, but verify warp size)' },
  { name: '__all_sync',       regex: symbol('__all_sync'),       category: 'warp_intrinsic', severity: 'warning', requiresManualReview: true,  suggestion: '__all_sync (same in HIP, but verify warp size)' },
  { name: '__activemask',     regex: symbol('__activemask'),     category: 'warp_intrinsic', severity: 'warning', requiresManualReview: true,  suggestion: '__activemask (HIP supports, but verify warp size)' },
  { name: '__match_any_sync', regex: symbol('__match_any_sync'), category: 'warp_intrinsic', severity: 'error',   requiresManualReview: true,  suggestion: 'No HIP equivalent for __match_any_sync; requires manual redesign' },
  { name: '__match_all_sync', regex: symbol('__match_all_sync'), category: 'warp_intrinsic', severity: 'error',   requiresManualReview: true,  suggestion: 'No HIP equivalent for __match_all_sync; requires manual redesign' },
  { name: '__syncwarp',       regex: symbol('__syncwarp'),       category: 'warp_intrinsic', severity: 'info',    requiresManualReview: true,  suggestion: 'HIP supports __syncwarp, but verify warp size' },
];

// ── Cooperative Group Patterns ──

const COOPERATIVE_GROUP_PATTERNS: DetectionPattern[] = [
  { name: 'this_grid',              regex: /\bthis_grid\s*\(\)/g,                          category: 'cooperative_group', severity: 'info',    requiresManualReview: false, suggestion: 'this_grid() (same in HIP)' },
  { name: 'this_thread_block',      regex: /\bthis_thread_block\s*\(\)/g,                  category: 'cooperative_group', severity: 'info',    requiresManualReview: false, suggestion: 'this_thread_block() (same in HIP)' },
  { name: 'tiled_partition',        regex: /\btiled_partition\s*\(/g,                      category: 'cooperative_group', severity: 'info',    requiresManualReview: false, suggestion: 'tiled_partition() (same in HIP)' },
  { name: 'coalesced_threads',      regex: /\bcoalesced_threads\s*\(\)/g,                  category: 'cooperative_group', severity: 'info',    requiresManualReview: false, suggestion: 'coalesced_threads() (same in HIP)' },
  { name: 'labeled_partition',      regex: /\blabeled_partition\s*\(/g,                    category: 'cooperative_group', severity: 'warning', requiresManualReview: true,  suggestion: 'labeled_partition() (check HIP CG support)' },
  { name: 'binary_partition',       regex: /\bbinary_partition\s*\(/g,                     category: 'cooperative_group', severity: 'warning', requiresManualReview: true,  suggestion: 'binary_partition() (check HIP CG support)' },
  { name: 'cooperative_groups_include', regex: /#\s*include\s+["<]cooperative_groups\.h[">]/g, category: 'cooperative_group', severity: 'info', requiresManualReview: false, suggestion: 'Replace with hip/hip_cooperative_groups.h' },
  { name: 'this_multi_grid',        regex: /\bthis_multi_grid\s*\(\)/g,                    category: 'cooperative_group', severity: 'warning', requiresManualReview: true,  suggestion: 'this_multi_grid() (check HIP multi-grid support)' },
  { name: 'group_sync',             regex: /\b(group|thread_block_tile|coalesced_group)\.sync\s*\(\)/g, category: 'cooperative_group', severity: 'info', requiresManualReview: false, suggestion: '.sync() (same in HIP CG)' },
];

// ── CUDA Graph API Patterns ──

const CUDA_GRAPH_PATTERNS: DetectionPattern[] = [
  { name: 'cudaGraphCreate',                    regex: symbol('cudaGraphCreate'),                    category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphCreate (ROCm 5.3+)' },
  { name: 'cudaGraphDestroy',                   regex: symbol('cudaGraphDestroy'),                   category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphDestroy' },
  { name: 'cudaGraphInstantiate',               regex: symbol('cudaGraphInstantiate'),               category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphInstantiate' },
  { name: 'cudaGraphInstantiateWithFlags',      regex: symbol('cudaGraphInstantiateWithFlags'),      category: 'cuda_graph', severity: 'error',   requiresManualReview: true,  suggestion: 'No direct HIP equivalent; check ROCm graph API' },
  { name: 'cudaGraphLaunch',                    regex: symbol('cudaGraphLaunch'),                    category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphLaunch' },
  { name: 'cudaGraphAddKernelNode',             regex: symbol('cudaGraphAddKernelNode'),             category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphAddKernelNode' },
  { name: 'cudaGraphAddMemcpyNode',             regex: symbol('cudaGraphAddMemcpyNode'),             category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphAddMemcpyNode' },
  { name: 'cudaGraphAddMemsetNode',             regex: symbol('cudaGraphAddMemsetNode'),             category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphAddMemsetNode' },
  { name: 'cudaGraphAddMemAllocNode',           regex: symbol('cudaGraphAddMemAllocNode'),           category: 'cuda_graph', severity: 'error',   requiresManualReview: true,  suggestion: 'No direct HIP equivalent; check ROCm graph API' },
  { name: 'cudaGraphAddMemFreeNode',            regex: symbol('cudaGraphAddMemFreeNode'),            category: 'cuda_graph', severity: 'error',   requiresManualReview: true,  suggestion: 'No direct HIP equivalent; check ROCm graph API' },
  { name: 'cudaGraphAddEventRecordNode',        regex: symbol('cudaGraphAddEventRecordNode'),        category: 'cuda_graph', severity: 'error',   requiresManualReview: true,  suggestion: 'No direct HIP equivalent; check ROCm graph API' },
  { name: 'cudaGraphAddEventWaitNode',          regex: symbol('cudaGraphAddEventWaitNode'),          category: 'cuda_graph', severity: 'error',   requiresManualReview: true,  suggestion: 'No direct HIP equivalent; check ROCm graph API' },
  { name: 'cudaGraphAddChildGraphNode',         regex: symbol('cudaGraphAddChildGraphNode'),         category: 'cuda_graph', severity: 'error',   requiresManualReview: true,  suggestion: 'No direct HIP equivalent for nested graphs' },
  { name: 'cudaGraphAddEmptyNode',              regex: symbol('cudaGraphAddEmptyNode'),              category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphAddEmptyNode' },
  { name: 'cudaGraphClone',                     regex: symbol('cudaGraphClone'),                     category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphClone' },
  { name: 'cudaGraphGetNodes',                  regex: symbol('cudaGraphGetNodes'),                  category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphGetNodes' },
  { name: 'cudaGraphExecDestroy',               regex: symbol('cudaGraphExecDestroy'),               category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphExecDestroy' },
  { name: 'cudaGraphExecKernelNodeSetParams',   regex: symbol('cudaGraphExecKernelNodeSetParams'),   category: 'cuda_graph', severity: 'error',   requiresManualReview: true,  suggestion: 'No direct HIP equivalent; check ROCm graph update API' },
  { name: 'cudaGraphDestroyNode',               regex: symbol('cudaGraphDestroyNode'),               category: 'cuda_graph', severity: 'warning', requiresManualReview: true,  suggestion: 'hipGraphDestroyNode' },
];

// ── cuRAND Patterns (device-side) ──

const CURAND_DEVICE_PATTERNS: DetectionPattern[] = [
  { name: 'curand_init',            regex: symbol('curand_init'),            category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_init' },
  { name: 'curand_uniform4',        regex: symbol('curand_uniform4'),        category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_uniform4' },
  { name: 'curand_uniform_double',  regex: symbol('curand_uniform_double'),  category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_uniform_double' },
  { name: 'curand_uniform2_double', regex: symbol('curand_uniform2_double'), category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_uniform2_double' },
  { name: 'curand_uniform',         regex: symbol('curand_uniform'),         category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_uniform' },
  { name: 'curand_normal2',         regex: symbol('curand_normal2'),         category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_normal2' },
  { name: 'curand_normal_double',   regex: symbol('curand_normal_double'),   category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_normal_double' },
  { name: 'curand_normal',          regex: symbol('curand_normal'),          category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_normal' },
  { name: 'curand_log_normal2',     regex: symbol('curand_log_normal2'),     category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_log_normal2' },
  { name: 'curand_log_normal',      regex: symbol('curand_log_normal'),      category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_log_normal' },
  { name: 'curand_poisson',         regex: symbol('curand_poisson'),         category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_poisson' },
  { name: 'curand_discrete',        regex: symbol('curand_discrete'),        category: 'device_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprand_discrete' },
  { name: 'curandState',            regex: /\bcurandState(?:MRG32k3a|Philox4_32_10|Sobol32|Sobol64|ScrambledSobol32|ScrambledSobol64)?_t\b/g, category: 'device_curand', severity: 'info', requiresManualReview: false, suggestion: 'hiprandState*' },
];

// ── cuRAND Patterns (host-side) ──

const CURAND_HOST_PATTERNS: DetectionPattern[] = [
  { name: 'curandCreateGenerator',         regex: symbol('curandCreateGenerator'),         category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandCreateGenerator' },
  { name: 'curandCreateGeneratorHost',     regex: symbol('curandCreateGeneratorHost'),     category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandCreateGeneratorHost' },
  { name: 'curandDestroyGenerator',        regex: symbol('curandDestroyGenerator'),        category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandDestroyGenerator' },
  { name: 'curandGenerateUniform',         regex: symbol('curandGenerateUniform'),         category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGenerateUniform' },
  { name: 'curandGenerateUniformDouble',   regex: symbol('curandGenerateUniformDouble'),   category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGenerateUniformDouble' },
  { name: 'curandGenerateNormal',          regex: symbol('curandGenerateNormal'),          category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGenerateNormal' },
  { name: 'curandGenerateNormalDouble',    regex: symbol('curandGenerateNormalDouble'),    category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGenerateNormalDouble' },
  { name: 'curandGenerateLogNormal',       regex: symbol('curandGenerateLogNormal'),       category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGenerateLogNormal' },
  { name: 'curandGenerateLogNormalDouble', regex: symbol('curandGenerateLogNormalDouble'), category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGenerateLogNormalDouble' },
  { name: 'curandGeneratePoisson',         regex: symbol('curandGeneratePoisson'),         category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGeneratePoisson' },
  { name: 'curandGenerateSeeds',           regex: symbol('curandGenerateSeeds'),           category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGenerateSeeds' },
  { name: 'curandSetStream',               regex: symbol('curandSetStream'),               category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandSetStream' },
  { name: 'curandSetSeed',                 regex: symbol('curandSetSeed'),                 category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandSetSeed' },
  { name: 'curandGetVersion',              regex: symbol('curandGetVersion'),              category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGetVersion' },
  { name: 'curandGenerator_t',             regex: /\bcurandGenerator_t\b/g,               category: 'host_curand', severity: 'info',    requiresManualReview: false, suggestion: 'hiprandGenerator_t' },
];

// ── cuBLAS Patterns ──

const CUBLAS_PATTERNS: DetectionPattern[] = [
  { name: 'cublasHandle_t',        regex: /\bcublasHandle_t\b/g,           category: 'cublas', severity: 'info',    requiresManualReview: false, suggestion: 'hipblasHandle_t' },
  { name: 'cublasCreate',          regex: symbol('cublasCreate'),          category: 'cublas', severity: 'info',    requiresManualReview: false, suggestion: 'hipblasCreate' },
  { name: 'cublasDestroy',         regex: symbol('cublasDestroy'),         category: 'cublas', severity: 'info',    requiresManualReview: false, suggestion: 'hipblasDestroy' },
  { name: 'cublasSetStream',       regex: symbol('cublasSetStream'),       category: 'cublas', severity: 'info',    requiresManualReview: false, suggestion: 'hipblasSetStream' },
  { name: 'cublasGetStream',       regex: symbol('cublasGetStream'),       category: 'cublas', severity: 'info',    requiresManualReview: false, suggestion: 'hipblasGetStream' },
  { name: 'cublasSetVector',       regex: symbol('cublasSetVector'),       category: 'cublas', severity: 'info',    requiresManualReview: false, suggestion: 'hipblasSetVector' },
  { name: 'cublasGetVector',       regex: symbol('cublasGetVector'),       category: 'cublas', severity: 'info',    requiresManualReview: false, suggestion: 'hipblasGetVector' },
  { name: 'cublasSetMatrix',       regex: symbol('cublasSetMatrix'),       category: 'cublas', severity: 'info',    requiresManualReview: false, suggestion: 'hipblasSetMatrix' },
  { name: 'cublasGetMatrix',       regex: symbol('cublasGetMatrix'),       category: 'cublas', severity: 'info',    requiresManualReview: false, suggestion: 'hipblasGetMatrix' },
  { name: 'cublasLtCreate',        regex: symbol('cublasLtCreate'),        category: 'cublas', severity: 'warning', requiresManualReview: true,  suggestion: 'hipblasLtCreate (check hipBLASLt support)' },
  { name: 'cublasLtMatmul',        regex: symbol('cublasLtMatmul'),        category: 'cublas', severity: 'warning', requiresManualReview: true,  suggestion: 'hipblasLtMatmul' },
  ];

// ── Library catch-all patterns ──
// Must be checked AFTER specific patterns for each library

const CUBLAS_CATCH_ALL: DetectionPattern = {
  name: 'cublas_api',
  regex: /\bcublas[A-Z][A-Za-z0-9_]*\b/g,
  category: 'cublas',
  severity: 'info',
  requiresManualReview: false,
  suggestion: 'hipblas equivalent exists for most cublas APIs',
};

const CUDNN_CATCH_ALL: DetectionPattern = {
  name: 'cudnn_api',
  regex: /\bcudnn[A-Z][A-Za-z0-9_]*\b/g,
  category: 'cudnn',
  severity: 'info',
  requiresManualReview: false,
  suggestion: 'MIOpen equivalent exists for most cudnn APIs',
};

/** Catch-all for any curand* symbols not handled by specific patterns above */
const CURAND_CATCH_ALL: DetectionPattern = {
  name: 'curand_api',
  regex: /\bcurand[A-Z][A-Za-z0-9_]*\b/g,
  category: 'device_curand',
  severity: 'info',
  requiresManualReview: false,
  suggestion: 'hiprand equivalent exists for most curand APIs',
};

/** Catch-all for any other cu-prefixed library symbols (cuComplex, cufft, cusparse, cusolver, etc.) */
const CU_LIBRARY_CATCH_ALL: DetectionPattern = {
  name: 'cu_library_api',
  regex: /\bcu(?:fft|sparse|solver|Complex|DoubleComplex|FloatComplex)[A-Za-z0-9_]*\b/g,
  category: 'runtime_api',
  severity: 'info',
  requiresManualReview: false,
  suggestion: 'Check rocFFT, rocSPARSE, rocSOLVER equivalent in ROCm docs',
};

// ── cuDNN Patterns ──

const CUDNN_PATTERNS: DetectionPattern[] = [
  { name: 'cudnnHandle_t',          regex: /\bcudnnHandle_t\b/g,             category: 'cudnn', severity: 'info',    requiresManualReview: false, suggestion: 'miopenHandle_t' },
  { name: 'cudnnCreate',            regex: symbol('cudnnCreate'),            category: 'cudnn', severity: 'info',    requiresManualReview: false, suggestion: 'miopenCreate' },
  { name: 'cudnnDestroy',           regex: symbol('cudnnDestroy'),           category: 'cudnn', severity: 'info',    requiresManualReview: false, suggestion: 'miopenDestroy' },
  { name: 'cudnnSetStream',         regex: symbol('cudnnSetStream'),         category: 'cudnn', severity: 'info',    requiresManualReview: false, suggestion: 'miopenSetStream' },
  { name: 'cudnnConvolutionForward',regex: symbol('cudnnConvolutionForward'),category: 'cudnn', severity: 'info',    requiresManualReview: false, suggestion: 'miopenConvolutionForward' },
  { name: 'cudnnConvolutionBackwardData',   regex: symbol('cudnnConvolutionBackwardData'),   category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenConvolutionBackwardData' },
  { name: 'cudnnConvolutionBackwardFilter', regex: symbol('cudnnConvolutionBackwardFilter'), category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenConvolutionBackwardFilter' },
  { name: 'cudnnSetRNNDescriptor',  regex: symbol('cudnnSetRNNDescriptor'),  category: 'cudnn', severity: 'warning', requiresManualReview: true,  suggestion: 'miopenSetRNNDescriptor (check RNN API differences)' },
  { name: 'cudnnGetRNNWorkspaceSize',regex: symbol('cudnnGetRNNWorkspaceSize'),category: 'cudnn', severity: 'warning', requiresManualReview: true, suggestion: 'miopenGetRNNWorkspaceSize' },
  { name: 'cudnnRNNForwardTraining',regex: symbol('cudnnRNNForwardTraining'),category: 'cudnn', severity: 'warning', requiresManualReview: true,  suggestion: 'miopenRNNForward (check diff in API signature)' },
  { name: 'cudnnBatchNormalizationForwardTraining', regex: symbol('cudnnBatchNormalizationForwardTraining'), category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenBatchNormalizationForwardTraining' },
  { name: 'cudnnBatchNormalizationForwardInference',regex: symbol('cudnnBatchNormalizationForwardInference'), category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenBatchNormalizationForwardInference' },
  { name: 'cudnnBatchNormalizationBackward',        regex: symbol('cudnnBatchNormalizationBackward'),        category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenBatchNormalizationBackward' },
  { name: 'cudnnActivationForward',  regex: symbol('cudnnActivationForward'), category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenActivationForward' },
  { name: 'cudnnActivationBackward', regex: symbol('cudnnActivationBackward'),category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenActivationBackward' },
  { name: 'cudnnPoolingForward',     regex: symbol('cudnnPoolingForward'),    category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenPoolingForward' },
  { name: 'cudnnPoolingBackward',    regex: symbol('cudnnPoolingBackward'),   category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenPoolingBackward' },
  { name: 'cudnnSoftmaxForward',     regex: symbol('cudnnSoftmaxForward'),    category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenSoftmaxForward' },
  { name: 'cudnnSoftmaxBackward',    regex: symbol('cudnnSoftmaxBackward'),   category: 'cudnn', severity: 'info', requiresManualReview: false, suggestion: 'miopenSoftmaxBackward' },
];

// ── TensorRT Patterns ──

const TENSORRT_PATTERNS: DetectionPattern[] = [
  { name: 'nvinfer1',        regex: /\bnvinfer1\b/g,       category: 'tensorrt', severity: 'error', requiresManualReview: true,  suggestion: 'No HIP equivalent for TensorRT; requires manual redesign using MIGraphX or ONNX runtime' },
  { name: 'nvinfer',         regex: /\bnvinfer\b/g,        category: 'tensorrt', severity: 'error', requiresManualReview: true,  suggestion: 'No HIP equivalent for TensorRT; requires manual redesign using MIGraphX or ONNX runtime' },
  { name: 'nvonnxparser',    regex: /\bnvonnxparser\b/g,   category: 'tensorrt', severity: 'error', requiresManualReview: true,  suggestion: 'No HIP equivalent; consider ONNX Runtime ROCm backend' },
  { name: 'createInferBuilder', regex: /\bcreateInferBuilder\b/g, category: 'tensorrt', severity: 'error', requiresManualReview: true, suggestion: 'No HIP equivalent; requires manual redesign' },
  { name: 'createInferRuntime', regex: /\bcreateInferRuntime\b/g, category: 'tensorrt', severity: 'error', requiresManualReview: true, suggestion: 'No HIP equivalent; requires manual redesign' },
  { name: 'IBuilder',        regex: /\bIBuilder\b/g,       category: 'tensorrt', severity: 'error', requiresManualReview: true,  suggestion: 'No HIP equivalent' },
  { name: 'INetworkDefinition', regex: /\bINetworkDefinition\b/g, category: 'tensorrt', severity: 'error', requiresManualReview: true, suggestion: 'No HIP equivalent' },
  { name: 'tensorrt_include',   regex: /#\s*include\s+["<]NvInfer[.>]/g, category: 'tensorrt', severity: 'error', requiresManualReview: true, suggestion: 'TensorRT has no ROCm equivalent; consider MIGraphX' },
];

// ── WMMA / nvcuda::wmma Patterns ──

const WMMA_PATTERNS: DetectionPattern[] = [
  { name: 'nvcuda::wmma',         regex: /nvcuda::wmma/g,              category: 'wmma', severity: 'warning', requiresManualReview: true,  suggestion: 'Use hipTensor (ROCm matrix core API) or rocWMMA' },
  { name: 'wmma::fragment',       regex: /wmma::fragment/g,            category: 'wmma', severity: 'warning', requiresManualReview: true,  suggestion: 'Use rocWMMA::fragment or hipTensor' },
  { name: 'wmma::load_matrix_sync', regex: /wmma::load_matrix_sync/g,  category: 'wmma', severity: 'warning', requiresManualReview: true,  suggestion: 'Use rocWMMA::load_matrix_sync' },
  { name: 'wmma::store_matrix_sync', regex: /wmma::store_matrix_sync/g,category: 'wmma', severity: 'warning', requiresManualReview: true,  suggestion: 'Use rocWMMA::store_matrix_sync' },
  { name: 'wmma::mma_sync',       regex: /wmma::mma_sync/g,            category: 'wmma', severity: 'warning', requiresManualReview: true,  suggestion: 'Use rocWMMA::mma_sync' },
  { name: 'wmma::fill_fragment',  regex: /wmma::fill_fragment/g,       category: 'wmma', severity: 'warning', requiresManualReview: true,  suggestion: 'Use rocWMMA::fill_fragment' },
];

// ── Texture Reference Patterns ──

const TEXTURE_REFERENCE_PATTERNS: DetectionPattern[] = [
  { name: 'texture_object',          regex: /\bcudaTextureObject_t\b/g,             category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'hipTextureObject_t (HIP supports texture objects)' },
  { name: 'cudaCreateTextureObject', regex: symbol('cudaCreateTextureObject'),       category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'hipCreateTextureObject' },
  { name: 'cudaDestroyTextureObject',regex: symbol('cudaDestroyTextureObject'),      category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'hipDestroyTextureObject' },
  { name: 'cudaBindTexture',         regex: symbol('cudaBindTexture'),               category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'hipBindTexture' },
  { name: 'cudaBindTexture2D',       regex: symbol('cudaBindTexture2D'),             category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'hipBindTexture2D' },
  { name: 'cudaBindTextureToArray',  regex: symbol('cudaBindTextureToArray'),        category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'hipBindTextureToArray' },
  { name: 'cudaUnbindTexture',       regex: symbol('cudaUnbindTexture'),             category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'hipUnbindTexture' },
  { name: 'cudaGetTextureAlignmentOffset', regex: symbol('cudaGetTextureAlignmentOffset'), category: 'texture_reference', severity: 'warning', requiresManualReview: true, suggestion: 'hipGetTextureAlignmentOffset' },
  { name: 'texture_ref_type',        regex: /\btexture\s*</g,                       category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'texture references use hip texture binding API' },
  { name: 'tex1D',                   regex: /\btex1D\b/g,                           category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'tex1D (same in HIP)' },
  { name: 'tex2D',                   regex: /\btex2D\b/g,                           category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'tex2D (same in HIP)' },
  { name: 'tex3D',                   regex: /\btex3D\b/g,                           category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'tex3D (same in HIP)' },
  { name: 'tex2DLayered',            regex: /\btex2DLayered\b/g,                    category: 'texture_reference', severity: 'warning', requiresManualReview: true,  suggestion: 'tex2DLayered (same in HIP)' },
];

// ── Shared Memory Patterns ──

const SHARED_MEMORY_PATTERNS: DetectionPattern[] = [
  { name: 'extern_shared_memory', regex: /\bextern\s+__shared__\b/g, category: 'dynamic_shared_memory', severity: 'warning', requiresManualReview: true, suggestion: 'extern __shared__ (HIP supports, but verify size semantics)' },
  { name: 'static_shared_memory', regex: /__shared__\s+(?!extern)/g,  category: 'shared_memory',        severity: 'info',    requiresManualReview: false, suggestion: '__shared__ (same in HIP)' },
];

// ── Runtime API Patterns (general cuda* catch-all after specific ones) ──

// These catch "cudaDeviceSynchronize" etc. not already matched above
const RUNTIME_API_PATTERNS: DetectionPattern[] = [
  { name: 'cudaDeviceSynchronize', regex: symbol('cudaDeviceSynchronize'), category: 'runtime_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipDeviceSynchronize' },
  { name: 'cudaDeviceReset',       regex: symbol('cudaDeviceReset'),       category: 'runtime_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipDeviceReset' },
  { name: 'cudaGetDevice',         regex: symbol('cudaGetDevice'),         category: 'runtime_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipGetDevice' },
  { name: 'cudaSetDevice',         regex: symbol('cudaSetDevice'),         category: 'runtime_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipSetDevice' },
  { name: 'cudaGetDeviceCount',    regex: symbol('cudaGetDeviceCount'),    category: 'runtime_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipGetDeviceCount' },
  { name: 'cudaSetDeviceFlags',    regex: symbol('cudaSetDeviceFlags'),    category: 'runtime_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipSetDeviceFlags' },
  { name: 'cudaGetDeviceProperties',regex: symbol('cudaGetDeviceProperties'),category: 'runtime_api', severity: 'info',requiresManualReview: false, suggestion: 'hipGetDeviceProperties' },
  { name: 'cudaChooseDevice',      regex: symbol('cudaChooseDevice'),      category: 'runtime_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipChooseDevice' },
  { name: 'cudaRuntimeGetVersion', regex: symbol('cudaRuntimeGetVersion'), category: 'runtime_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipRuntimeGetVersion' },
  { name: 'cudaDriverGetVersion',  regex: symbol('cudaDriverGetVersion'),  category: 'runtime_api', severity: 'info',    requiresManualReview: false, suggestion: 'hipDriverGetVersion' },
  { name: 'cudaSetValidDevices',   regex: symbol('cudaSetValidDevices'),   category: 'runtime_api', severity: 'warning', requiresManualReview: true,  suggestion: 'hipSetValidDevices (check multi-device support)' },
  { name: 'cudaDeviceEnablePeerAccess',   regex: symbol('cudaDeviceEnablePeerAccess'),   category: 'runtime_api', severity: 'warning', requiresManualReview: true, suggestion: 'hipDeviceEnablePeerAccess' },
  { name: 'cudaDeviceDisablePeerAccess',  regex: symbol('cudaDeviceDisablePeerAccess'),  category: 'runtime_api', severity: 'warning', requiresManualReview: true, suggestion: 'hipDeviceDisablePeerAccess' },
  { name: 'cudaDeviceCanAccessPeer',      regex: symbol('cudaDeviceCanAccessPeer'),      category: 'runtime_api', severity: 'warning', requiresManualReview: true, suggestion: 'hipDeviceCanAccessPeer' },
  { name: 'cudaThreadExchangeStreamCaptureMode', regex: symbol('cudaThreadExchangeStreamCaptureMode'), category: 'runtime_api', severity: 'warning', requiresManualReview: true, suggestion: 'hipThreadExchangeStreamCaptureMode' },
];

// ── Kernel Launch Pattern ──

const KERNEL_LAUNCH_PATTERN: DetectionPattern = {
  name: 'kernel_launch',
  regex: /<<<\s*[^>]/g,
  category: 'kernel_launch',
  severity: 'info',
  requiresManualReview: false,
  suggestion: 'Convert to hipLaunchKernelGGL(...)',
};

// ── `cuda-prefixed identifier catch-all ──
// Must be checked LAST — catches any remaining cuda* symbols not matched above

const CUDA_CATCH_ALL_PATTERN: DetectionPattern = {
  name: 'cuda_unknown',
  regex: /\bcuda[A-Z][A-Za-z0-9_]*\b/g,
  category: 'runtime_api',
  severity: 'warning',
  requiresManualReview: true,
  suggestion: 'Check for HIP equivalent in ROCm documentation',
};

// ── Combined pattern list ──

/**
 * All detection patterns, ordered from most specific to most general.
 * Patterns are tested in this order; the first match "claims" the detection.
 */
export const ALL_PATTERNS: DetectionPattern[] = [
  // Device attributes (simple keywords, very specific)
  ...DEVICE_ATTRIBUTE_PATTERNS,

  // Shared memory
  ...SHARED_MEMORY_PATTERNS,

  // Atomic operations
  ...ATOMIC_PATTERNS,

  // Warp intrinsics
  ...WARP_INTRINSIC_PATTERNS,

  // Cooperative groups
  ...COOPERATIVE_GROUP_PATTERNS,

  // WMMA
  ...WMMA_PATTERNS,

  // Memory APIs
  ...MEMORY_API_PATTERNS,

  // Streams
  ...STREAM_PATTERNS,

  // Events
  ...EVENT_PATTERNS,

  // CUDA Graphs
  ...CUDA_GRAPH_PATTERNS,

  // cuRAND device & host (specific then catch-all)
  ...CURAND_DEVICE_PATTERNS,
  ...CURAND_HOST_PATTERNS,
  CURAND_CATCH_ALL,

  // cuBLAS (specific then catch-all)
  ...CUBLAS_PATTERNS,
  CUBLAS_CATCH_ALL,

  // cuDNN (specific then catch-all)
  ...CUDNN_PATTERNS,
  CUDNN_CATCH_ALL,

  // TensorRT
  ...TENSORRT_PATTERNS,

  // Texture references
  ...TEXTURE_REFERENCE_PATTERNS,

  // Other runtime APIs
  ...RUNTIME_API_PATTERNS,

  // Kernel launch (<<<)
  KERNEL_LAUNCH_PATTERN,

  // Catch-all for other cu-prefixed library symbols (cuFFT, cuSPARSE, cuSOLVER, cuComplex, etc.)
  CU_LIBRARY_CATCH_ALL,

  // Fallback catch-all for unrecognized cuda* symbols
  CUDA_CATCH_ALL_PATTERN,
];

/** Count of all detection patterns */
export const PATTERN_COUNT = ALL_PATTERNS.length;