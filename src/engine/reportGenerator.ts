/**
 * Report Generator
 *
 * Converts the structured migration analysis (from the source analyzer and
 * migration intelligence engine) into a developer-friendly, structured report.
 *
 * Completely independent of the translator, parser, AST analyzer, and
 * migration engine — only imports types from those modules.
 *
 * The frontend will render this report later (no HTML generated here).
 */

import type { SourceAnalysisResult, DetectedFeature, FeatureCategory } from './source-analyzer/types';
import type {
  MigrationAssessment,
  ManualReviewItem,
  MigrationDifficultyLabel,
} from './migrationEngine';

// ────────────────────────────────────────────────────────
//  Report Types
// ────────────────────────────────────────────────────────

export interface RuntimeApiItem {
  originalApi: string;
  hipReplacement: string;
  lineNumber: number;
  status: 'Translated' | 'Unknown';
}

export interface LibraryMigrationItem {
  library: string;
  amdEquivalent: string;
  migrationType: 'Automatic' | 'Manual' | 'Unsupported';
  details: string;
  recommendation: string;
  occurrences: number;
}

export interface AmdCompatibilityItem {
  feature: string;
  severity: 'Info' | 'Warning' | 'Error';
  explanation: string;
  whyMatters: string;
  recommendedFix: string;
  expectedImpact: string;
  referenceCategory: string;
  occurrences: number;
}

export interface CodeChangeItem {
  original: string;
  replacement: string;
  lineNumbers: number[];
  occurrences: number;
  /** A sample CUDA source line showing the API in context (constructed for display) */
  sampleLine: string;
  /** The same sample line translated to HIP */
  hipLine: string;
}

export interface FixupHint {
  feature: string;
  category: string;
  suggestion: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
}

export interface MigrationSummary {
  overallRocmReadiness: number;
  migrationDifficulty: MigrationDifficultyLabel;
  difficultyScore: number;
  estimatedEngineeringEffort: string;
  effortExplanation: string;
  totalCudaApisDetected: number;
  totalAutomaticTranslations: number;
  totalManualReviewItems: number;
  sourceLines: number;
  runtimeApiCount: number;
  kernelCount: number;
  libraryTypes: string[];
  unknownSymbolCount: number;
}

export interface RoadmapStep {
  stepNumber: number;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  estimatedEffort: string;
  type: 'Automatic' | 'Manual';
  status: 'Pending' | 'In Progress' | 'Completed' | 'Not Applicable';
}

export interface DeveloperReport {
  metadata: {
    generatedAt: string;
    sourceLines: number;
    fileName: string | null;
  };
  migrationSummary: MigrationSummary;
  runtimeApiMigration: RuntimeApiItem[];
  cudaLibraryMigration: LibraryMigrationItem[];
  amdCompatibility: AmdCompatibilityItem[];
  manualReview: ManualReviewItem[];
  codeChanges: CodeChangeItem[];
  fixupHints: FixupHint[];
  roadmap: RoadmapStep[];
}

// ────────────────────────────────────────────────────────
//  Internal: Known CUDA → HIP API mappings
// ────────────────────────────────────────────────────────

interface KnownMapping {
  hip: string;
}

const KNOWN_API_MAP: Record<string, KnownMapping> = {
  // ── Memory APIs ──
  cudaMalloc: { hip: 'hipMalloc' },
  cudaMallocHost: { hip: 'hipHostMalloc' },
  cudaMallocManaged: { hip: 'hipMallocManaged' },
  cudaMallocPitch: { hip: 'hipMallocPitch' },
  cudaMallocArray: { hip: 'hipMallocArray' },
  cudaMalloc3D: { hip: 'hipMalloc3D' },
  cudaMalloc3DArray: { hip: 'hipMalloc3DArray' },
  cudaFree: { hip: 'hipFree' },
  cudaFreeHost: { hip: 'hipHostFree' },
  cudaMemcpy: { hip: 'hipMemcpy' },
  cudaMemcpyAsync: { hip: 'hipMemcpyAsync' },
  cudaMemcpy2D: { hip: 'hipMemcpy2D' },
  cudaMemcpy2DAsync: { hip: 'hipMemcpy2DAsync' },
  cudaMemcpy3D: { hip: 'hipMemcpy3D' },
  cudaMemcpy3DAsync: { hip: 'hipMemcpy3DAsync' },
  cudaMemcpyToSymbol: { hip: 'hipMemcpyToSymbol' },
  cudaMemcpyFromSymbol: { hip: 'hipMemcpyFromSymbol' },
  cudaMemcpyToSymbolAsync: { hip: 'hipMemcpyToSymbolAsync' },
  cudaMemcpyFromSymbolAsync: { hip: 'hipMemcpyFromSymbolAsync' },
  cudaMemset: { hip: 'hipMemset' },
  cudaMemsetAsync: { hip: 'hipMemsetAsync' },
  cudaMemset2D: { hip: 'hipMemset2D' },
  cudaMemset2DAsync: { hip: 'hipMemset2DAsync' },
  cudaMemset3D: { hip: 'hipMemset3D' },
  cudaMemset3DAsync: { hip: 'hipMemset3DAsync' },
  cudaMemGetInfo: { hip: 'hipMemGetInfo' },

  // ── Stream APIs ──
  cudaStreamCreate: { hip: 'hipStreamCreate' },
  cudaStreamCreateWithFlags: { hip: 'hipStreamCreateWithFlags' },
  cudaStreamCreateWithPriority: { hip: 'hipStreamCreateWithPriority' },
  cudaStreamDestroy: { hip: 'hipStreamDestroy' },
  cudaStreamSynchronize: { hip: 'hipStreamSynchronize' },
  cudaStreamWaitEvent: { hip: 'hipStreamWaitEvent' },
  cudaStreamAddCallback: { hip: 'hipStreamAddCallback' },
  cudaStreamQuery: { hip: 'hipStreamQuery' },
  cudaStreamGetFlags: { hip: 'hipStreamGetFlags' },
  cudaStreamGetPriority: { hip: 'hipStreamGetPriority' },
  cudaStreamAttachMemAsync: { hip: 'hipStreamAttachMemAsync' },
  cudaStreamBeginCapture: { hip: 'hipStreamBeginCapture' },
  cudaStreamEndCapture: { hip: 'hipStreamEndCapture' },
  cudaStreamIsCapturing: { hip: 'hipStreamIsCapturing' },
  cudaStreamGetCaptureInfo: { hip: 'hipStreamGetCaptureInfo' },
  cudaStreamUpdateCaptureDependencies: { hip: 'hipStreamUpdateCaptureDependencies' },

  // ── Event APIs ──
  cudaEventCreate: { hip: 'hipEventCreate' },
  cudaEventCreateWithFlags: { hip: 'hipEventCreateWithFlags' },
  cudaEventDestroy: { hip: 'hipEventDestroy' },
  cudaEventRecord: { hip: 'hipEventRecord' },
  cudaEventSynchronize: { hip: 'hipEventSynchronize' },
  cudaEventQuery: { hip: 'hipEventQuery' },
  cudaEventElapsedTime: { hip: 'hipEventElapsedTime' },

  // ── Device Management ──
  cudaSetDevice: { hip: 'hipSetDevice' },
  cudaGetDevice: { hip: 'hipGetDevice' },
  cudaGetDeviceCount: { hip: 'hipGetDeviceCount' },
  cudaGetDeviceProperties: { hip: 'hipGetDeviceProperties' },
  cudaDeviceReset: { hip: 'hipDeviceReset' },
  cudaDeviceSynchronize: { hip: 'hipDeviceSynchronize' },
  cudaDeviceGetAttribute: { hip: 'hipDeviceGetAttribute' },
  cudaDeviceGetStreamPriorityRange: { hip: 'hipDeviceGetStreamPriorityRange' },
  cudaDeviceSetCacheConfig: { hip: 'hipDeviceSetCacheConfig' },
  cudaDeviceGetCacheConfig: { hip: 'hipDeviceGetCacheConfig' },
  cudaDeviceSetSharedMemConfig: { hip: 'hipDeviceSetSharedMemConfig' },
  cudaDeviceGetSharedMemConfig: { hip: 'hipDeviceGetSharedMemConfig' },
  cudaChooseDevice: { hip: 'hipChooseDevice' },
  cudaSetDeviceFlags: { hip: 'hipSetDeviceFlags' },
  cudaGetDeviceFlags: { hip: 'hipGetDeviceFlags' },
  cudaDeviceEnablePeerAccess: { hip: 'hipDeviceEnablePeerAccess' },
  cudaDeviceDisablePeerAccess: { hip: 'hipDeviceDisablePeerAccess' },
  cudaDeviceCanAccessPeer: { hip: 'hipDeviceCanAccessPeer' },
  cudaDeviceGetP2PAttribute: { hip: 'hipDeviceGetP2PAttribute' },
  cudaDeviceGetByPCIBusId: { hip: 'hipDeviceGetByPCIBusId' },
  cudaDeviceGetPCIBusId: { hip: 'hipDeviceGetPCIBusId' },

  // ── Kernel Launch ──
  '<<<...>>>': { hip: 'hipLaunchKernelGGL' },

  // ── Error Handling ──
  cudaGetLastError: { hip: 'hipGetLastError' },
  cudaPeekAtLastError: { hip: 'hipPeekAtLastError' },
  cudaGetErrorString: { hip: 'hipGetErrorString' },
  cudaGetErrorName: { hip: 'hipGetErrorName' },
  cudaError_t: { hip: 'hipError_t' },
  cudaSuccess: { hip: 'hipSuccess' },
  cudaErrorInvalidValue: { hip: 'hipErrorInvalidValue' },
  cudaErrorMemoryAllocation: { hip: 'hipErrorMemoryAllocation' },

  // ── Texture ──
  cudaCreateTextureObject: { hip: 'hipCreateTextureObject' },
  cudaDestroyTextureObject: { hip: 'hipDestroyTextureObject' },
  cudaGetTextureObjectResourceDesc: { hip: 'hipGetTextureObjectResourceDesc' },
  cudaGetTextureObjectTextureDesc: { hip: 'hipGetTextureObjectTextureDesc' },
  cudaGetTextureObjectResourceViewDesc: { hip: 'hipGetTextureObjectResourceViewDesc' },
  cudaBindTexture: { hip: 'hipBindTexture' },
  cudaUnbindTexture: { hip: 'hipUnbindTexture' },
  cudaBindTexture2D: { hip: 'hipBindTexture2D' },
  cudaBindTextureToArray: { hip: 'hipBindTextureToArray' },
  cudaUnbindTextureFromArray: { hip: 'hipUnbindTextureFromArray' },
  tex1Dfetch: { hip: 'tex1Dfetch' },
  tex1D: { hip: 'tex1D' },
  tex2D: { hip: 'tex2D' },
  tex3D: { hip: 'tex3D' },
  tex2DLayered: { hip: 'tex2DLayered' },
  texCubemap: { hip: 'texCubemap' },

  // ── Occupancy ──
  cudaOccupancyMaxActiveBlocksPerMultiprocessor: { hip: 'hipOccupancyMaxActiveBlocksPerMultiprocessor' },
  cudaOccupancyMaxActiveBlocksPerMultiprocessorWithFlags: { hip: 'hipOccupancyMaxActiveBlocksPerMultiprocessorWithFlags' },
  cudaOccupancyMaxPotentialBlockSize: { hip: 'hipOccupancyMaxPotentialBlockSize' },

  // ── IPCS ──
  cudaIpcGetMemHandle: { hip: 'hipIpcGetMemHandle' },
  cudaIpcOpenMemHandle: { hip: 'hipIpcOpenMemHandle' },
  cudaIpcCloseMemHandle: { hip: 'hipIpcCloseMemHandle' },
  cudaIpcGetEventHandle: { hip: 'hipIpcGetEventHandle' },
  cudaIpcOpenEventHandle: { hip: 'hipIpcOpenEventHandle' },

  // ── Profiling ──
  cudaProfilerStart: { hip: 'hipProfilerStart' },
  cudaProfilerStop: { hip: 'hipProfilerStop' },
  cudaProfilerInitialize: { hip: 'hipProfilerInitialize' },

  // ── Driver API ──
  cuInit: { hip: 'hipInit' },
  cuDriverGetVersion: { hip: 'hipDriverGetVersion' },
  cuCtxCreate: { hip: 'hipCtxCreate' },
  cuCtxDestroy: { hip: 'hipCtxDestroy' },
  cuCtxPushCurrent: { hip: 'hipCtxPushCurrent' },
  cuCtxPopCurrent: { hip: 'hipCtxPopCurrent' },
  cuCtxSetCurrent: { hip: 'hipCtxSetCurrent' },
  cuCtxGetCurrent: { hip: 'hipCtxGetCurrent' },
  cuCtxGetDevice: { hip: 'hipCtxGetDevice' },
  cuCtxSynchronize: { hip: 'hipCtxSynchronize' },
  cuModuleLoad: { hip: 'hipModuleLoad' },
  cuModuleLoadData: { hip: 'hipModuleLoadData' },
  cuModuleUnload: { hip: 'hipModuleUnload' },
  cuModuleGetFunction: { hip: 'hipModuleGetFunction' },
  cuModuleGetGlobal: { hip: 'hipModuleGetGlobal' },
  cuMemAlloc: { hip: 'hipMemAlloc' },
  cuMemAllocHost: { hip: 'hipMemAllocHost' },
  cuMemAllocManaged: { hip: 'hipMemAllocManaged' },
  cuMemFree: { hip: 'hipMemFree' },
  cuMemFreeHost: { hip: 'hipMemFreeHost' },
  cuMemcpyHtoD: { hip: 'hipMemcpyHtoD' },
  cuMemcpyDtoH: { hip: 'hipMemcpyDtoH' },
  cuMemcpyDtoD: { hip: 'hipMemcpyDtoD' },
  cuMemcpyHtoDAsync: { hip: 'hipMemcpyHtoDAsync' },
  cuMemcpyDtoHAsync: { hip: 'hipMemcpyDtoHAsync' },
  cuMemcpyDtoDAsync: { hip: 'hipMemcpyDtoDAsync' },
  cuMemSet: { hip: 'hipMemsetD8' },
  cuMemGetInfo: { hip: 'hipMemGetInfo' },
  cuStreamCreate: { hip: 'hipStreamCreate' },
  cuStreamDestroy: { hip: 'hipStreamDestroy' },
  cuStreamSynchronize: { hip: 'hipStreamSynchronize' },
  cuEventCreate: { hip: 'hipEventCreate' },
  cuEventDestroy: { hip: 'hipEventDestroy' },
  cuEventRecord: { hip: 'hipEventRecord' },
  cuEventSynchronize: { hip: 'hipEventSynchronize' },
  cuEventElapsedTime: { hip: 'hipEventElapsedTime' },
  cuFuncSetAttribute: { hip: 'hipFuncSetAttribute' },
  cuLaunchKernel: { hip: 'hipLaunchKernel' },
  cuGraphCreate: { hip: 'hipGraphCreate' },
  cuGraphDestroy: { hip: 'hipGraphDestroy' },
  cuGraphAddKernelNode: { hip: 'hipGraphAddKernelNode' },
  cuGraphAddMemcpyNode: { hip: 'hipGraphAddMemcpyNode' },
  cuGraphAddMemsetNode: { hip: 'hipGraphAddMemsetNode' },
  cuGraphAddEmptyNode: { hip: 'hipGraphAddEmptyNode' },
  cuGraphAddChildGraphNode: { hip: 'hipGraphAddChildGraphNode' },
  cuGraphAddMemAllocNode: { hip: 'hipGraphAddMemAllocNode' },
  cuGraphAddMemFreeNode: { hip: 'hipGraphAddMemFreeNode' },
  cuGraphAddEventRecordNode: { hip: 'hipGraphAddEventRecordNode' },
  cuGraphAddEventWaitNode: { hip: 'hipGraphAddEventWaitNode' },
  cuGraphInstantiate: { hip: 'hipGraphInstantiate' },
  cuGraphLaunch: { hip: 'hipGraphLaunch' },
  cuGraphExecUpdate: { hip: 'hipGraphExecUpdate' },
  cuGraphGetNodes: { hip: 'hipGraphGetNodes' },
  cuGraphGetEdges: { hip: 'hipGraphGetEdges' },
  cuGraphClone: { hip: 'hipGraphClone' },
  cuGraphNodeGetType: { hip: 'hipGraphNodeGetType' },
  cuGraphKernelNodeGetParams: { hip: 'hipGraphKernelNodeGetParams' },
  cuGraphKernelNodeSetParams: { hip: 'hipGraphKernelNodeSetParams' },
};

/** Map of library names to their AMD equivalents */
const LIBRARY_AMD_MAP: Record<string, { equivalent: string; migrationType: LibraryMigrationItem['migrationType']; details: string }> = {
  cublas: { equivalent: 'hipBLAS', migrationType: 'Automatic', details: 'Most cuBLAS APIs have direct hipBLAS equivalents. The API signatures are nearly identical.' },
  host_curand: { equivalent: 'hipRAND', migrationType: 'Automatic', details: 'Host-side cuRAND APIs map directly to hipRAND.' },
  device_curand: { equivalent: 'hipRAND (device)', migrationType: 'Automatic', details: 'Device-side cuRAND APIs (curand_init, curand_uniform, etc.) have direct hipRAND equivalents.' },
  cudnn: { equivalent: 'MIOpen', migrationType: 'Manual', details: 'MIOpen covers most common cuDNN operations but API signatures differ. Some advanced features (e.g. fused attention, ND convolution extensions) may not have direct equivalents.' },
  tensorrt: { equivalent: 'MIGraphX / ONNX Runtime ROCm', migrationType: 'Unsupported', details: 'TensorRT has no direct HIP equivalent. Requires architectural redesign using MIGraphX for inference or ONNX Runtime with ROCm execution provider.' },
};

/** Categories the report treats as "NVIDIA libraries" for fixup hints */
const FIXUP_HINT_CATEGORIES: FeatureCategory[] = [
  'cuda_graph', 'wmma', 'warp_intrinsic', 'cooperative_group', 'texture_reference',
  'cublas', 'cudnn', 'tensorrt', 'device_curand', 'host_curand',
];

// ────────────────────────────────────────────────────────
//  1. Migration Summary
// ────────────────────────────────────────────────────────

function buildMigrationSummary(
  analysis: SourceAnalysisResult,
  assessment: MigrationAssessment,
): MigrationSummary {
  const { features, source } = analysis;
  const { summary } = assessment;

  const reviewFeatures = features.filter(f => f.requiresManualReview);
  const autoFeatures = features.length - reviewFeatures.length;

  const effort = estimateEngineeringEffort(analysis, assessment);

  return {
    overallRocmReadiness: summary.readinessScore,
    migrationDifficulty: summary.migrationDifficulty.label,
    difficultyScore: summary.migrationDifficulty.score,
    estimatedEngineeringEffort: effort.label,
    effortExplanation: effort.explanation,
    totalCudaApisDetected: features.length,
    totalAutomaticTranslations: autoFeatures,
    totalManualReviewItems: reviewFeatures.length,
    sourceLines: source.totalLines,
    runtimeApiCount: summary.compatibilitySummary.runtimeApiCount,
    kernelCount: summary.compatibilitySummary.kernelCount,
    libraryTypes: summary.compatibilitySummary.libraryTypes,
    unknownSymbolCount: summary.compatibilitySummary.unknownSymbolCount,
  };
}

// ── Factor weights for engineering effort estimation ──
// Each weight represents the relative complexity contribution
// of one occurrence of the corresponding factor.

/** Map a total weighted score to a human-readable effort range label */
function scoreToLabel(score: number): string {
  if (score < 5) return '< 30 minutes';
  if (score <= 15) return '30 minutes – 2 hours';
  if (score <= 30) return '2–8 hours';
  if (score <= 50) return '1–2 developer days';
  if (score <= 80) return '3–5 developer days';
  if (score <= 120) return '1–2 weeks';
  return 'Several weeks';
}

/**
 * Estimate the engineering effort required to migrate a CUDA project to HIP/ROCm.
 *
 * Uses a multi-factor weighted scoring model that considers every detected CUDA
 * feature category, the number of manual review items, unknown symbols, and the
 * overall difficulty score. No AI/LLM involved — purely rule-based from the
 * analyzed source data.
 *
 * @returns An object with a human-readable `label` (effort range) and an `explanation`
 *          of what factors drove the estimate.
 */
function estimateEngineeringEffort(
  analysis: SourceAnalysisResult,
  assessment: MigrationAssessment,
): { label: string; explanation: string } {
  const { features } = analysis;
  const { summary } = assessment;
  const compat = summary.compatibilitySummary;

  // ── Count all contributing factors ──

  const runtimeApiCount = compat.runtimeApiCount;
  const kernelCount = compat.kernelCount;
  const libraryTypes = compat.libraryTypes;
  const unknownSymbolCount = compat.unknownSymbolCount;

  const reviewFeatureCount = features.filter(f => f.requiresManualReview).length;

  // Unique feature counts per high-complexity category
  const sharedMemCount = features.filter(f => f.category === 'shared_memory').length;
  const dynSharedCount = features.filter(f => f.category === 'dynamic_shared_memory').length;
  const warpUnique = new Set(features.filter(f => f.category === 'warp_intrinsic').map(f => f.feature)).size;
  const cgUnique = new Set(features.filter(f => f.category === 'cooperative_group').map(f => f.feature)).size;
  const graphUnique = new Set(features.filter(f => f.category === 'cuda_graph').map(f => f.feature)).size;
  const wmmaUnique = new Set(features.filter(f => f.category === 'wmma').map(f => f.feature)).size;
  const textureCount = features.filter(f => f.category === 'texture_reference').length;
  const atomicCount = features.filter(f => f.category === 'atomic_operation').length;

  // ── Compute weighted score ──
  // Weights are calibrated empirically:
  //   1-2  = simple find-and-replace (runtime APIs, static shared mem, atomics)
  //   3-5  = moderate complexity (kernels, dynamic shared mem, texture refs)
  //   6-10 = high complexity (warp intrinsics, co-op groups, libraries)
  //  12-15 = very high (CUDA Graphs, WMMA, unknown APIs, manual reviews)

  let score = 0;

  // Baseline: runtime APIs (1 pt per unique group of ~10)
  score += runtimeApiCount * 1;

  // Kernel complexity (3 pts per kernel — needs manual launch config verification)
  score += kernelCount * 3;

  // Libraries (8 pts per unique library — each has its own API surface)
  score += libraryTypes.length * 8;

  // Unknown symbols (10 pts each — require individual research)
  score += unknownSymbolCount * 10;

  // Manual review items (8 pts each — need developer attention)
  score += reviewFeatureCount * 8;

  // Shared memory (1 pt per static decl — trivial)
  score += sharedMemCount * 1;

  // Dynamic shared memory (4 pts per usage — subtle launch-time differences)
  score += dynSharedCount * 4;

  // Warp intrinsics (6 pts per unique intrinsic — warp-size divergence)
  score += warpUnique * 6;

  // Cooperative groups (7 pts per unique type — behaviour verification required)
  score += cgUnique * 7;

  // CUDA Graphs (12 pts per unique graph API — partial HIP support)
  score += graphUnique * 12;

  // WMMA (14 pts per unique WMMA feature — fundamentally different API)
  score += wmmaUnique * 14;

  // Texture references (4 pts per usage — binding differences)
  score += textureCount * 4;

  // Atomic operations (1 pt per usage — mostly compatible)
  score += atomicCount * 1;

  // ── Build explanation ──

  const factors: string[] = [];

  if (runtimeApiCount > 0) factors.push(`${runtimeApiCount} runtime API${runtimeApiCount > 1 ? 's' : ''}`);
  if (kernelCount > 0) factors.push(`${kernelCount} kernel launch${kernelCount > 1 ? 'es' : ''}`);
  if (libraryTypes.length > 0) factors.push(`${libraryTypes.length} CUDA librar${libraryTypes.length > 1 ? 'ies' : 'y'} (${libraryTypes.join(', ')})`);
  if (unknownSymbolCount > 0) factors.push(`${unknownSymbolCount} unknown symbol${unknownSymbolCount > 1 ? 's' : ''}`);
  if (reviewFeatureCount > 0) factors.push(`${reviewFeatureCount} manual review item${reviewFeatureCount > 1 ? 's' : ''}`);
  if (warpUnique > 0) factors.push(`${warpUnique} warp intrinsic type${warpUnique > 1 ? 's' : ''}`);
  if (wmmaUnique > 0) factors.push(`${wmmaUnique} WMMA feature${wmmaUnique > 1 ? 's' : ''}`);
  if (graphUnique > 0) factors.push(`${graphUnique} CUDA Graph API${graphUnique > 1 ? 's' : ''}`);
  if (cgUnique > 0) factors.push(`cooperative groups`);
  if (dynSharedCount > 0) factors.push(`dynamic shared memory`);
  if (textureCount > 0) factors.push(`texture references`);
  if (sharedMemCount > 0 && factors.length === 0) factors.push(`shared memory`);

  let explanation: string;
  if (factors.length === 0) {
    explanation = 'No CUDA-specific features detected — trivial effort.';
  } else {
    const top = factors.slice(0, 4).join(', ');
    const remaining = factors.length > 4 ? ` and ${factors.length - 4} more factor${factors.length - 4 > 1 ? 's' : ''}` : '';
    explanation = `Driven by ${top}${remaining}.`;
  }

  const label = scoreToLabel(score);

  return { label, explanation };
}

// ────────────────────────────────────────────────────────
//  2. Runtime API Migration
// ────────────────────────────────────────────────────────

function buildRuntimeApiMigration(features: DetectedFeature[]): RuntimeApiItem[] {
  const items: RuntimeApiItem[] = [];
  const seen = new Set<string>();

  // Collect unique runtime API features with their line numbers
  for (const feat of features) {
    if (feat.category !== 'runtime_api' && feat.category !== 'memory_api' &&
        feat.category !== 'stream' && feat.category !== 'event') {
      continue;
    }

    const apiName = feat.feature;

    // Skip catch-all / synthetic entries
    if (apiName === 'cuda_runtime_api' || apiName === 'cuda_unknown' || apiName === 'cu_library_api') {
      continue;
    }

    const mapping = KNOWN_API_MAP[apiName];
    const hipName = mapping?.hip ?? feat.suggestion ?? '';
    const key = `${apiName}:${hipName}`;

    // If we already have this API from another line, skip duplicate entries
    // (the code changes section will show all line numbers aggregated)
    if (seen.has(key)) continue;
    seen.add(key);

    items.push({
      originalApi: apiName,
      hipReplacement: hipName || 'Unknown — requires research',
      lineNumber: feat.line,
      status: hipName ? 'Translated' : 'Unknown',
    });
  }

  return items.sort((a, b) => a.lineNumber - b.lineNumber);
}

// ────────────────────────────────────────────────────────
//  3. CUDA Library Migration
// ────────────────────────────────────────────────────────

function buildLibraryMigration(features: DetectedFeature[]): LibraryMigrationItem[] {
  const items: LibraryMigrationItem[] = [];

  // Group features by library category
  const libraryCategories: FeatureCategory[] = ['cublas', 'host_curand', 'device_curand', 'cudnn', 'tensorrt'];

  for (const cat of libraryCategories) {
    const catFeatures = features.filter(f => f.category === cat);
    if (catFeatures.length === 0) continue;

    const libName = catFeatures[0].feature;
    const amdInfo = LIBRARY_AMD_MAP[cat];
    const uniqueAPIs = new Set(catFeatures.map(f => f.feature)).size;

    const displayName = cat === 'cublas' ? 'cuBLAS'
      : cat === 'host_curand' ? 'cuRAND (host)'
      : cat === 'device_curand' ? 'cuRAND (device)'
      : cat === 'cudnn' ? 'cuDNN'
      : cat === 'tensorrt' ? 'TensorRT'
      : cat;

    items.push({
      library: displayName,
      amdEquivalent: amdInfo?.equivalent ?? 'Unknown',
      migrationType: amdInfo?.migrationType ?? 'Manual',
      details: amdInfo?.details ?? `${uniqueAPIs} unique API${uniqueAPIs > 1 ? 's' : ''} detected in category '${cat}'.`,
      recommendation: buildLibraryRecommendation(cat, catFeatures.length),
      occurrences: catFeatures.length,
    });
  }

  // Also check for WMMA (it's architecture-level, not a library, but treated as one in the report)
  const wmmaFeatures = features.filter(f => f.category === 'wmma');
  if (wmmaFeatures.length > 0) {
    const uniqueAPIs = new Set(wmmaFeatures.map(f => f.feature)).size;
    items.push({
      library: 'WMMA / nvcuda::wmma',
      amdEquivalent: 'rocWMMA / hipTensor',
      migrationType: 'Manual',
      details: `${uniqueAPIs} unique WMMA feature${uniqueAPIs > 1 ? 's' : ''} detected. nvcuda::wmma has no direct HIP equivalent. Must migrate to rocWMMA or hipTensor.`,
      recommendation: 'Replace nvcuda::wmma fragments with rocWMMA API or restructure to use rocBLAS level-3 operations. For small matrices, manual tiling with regular tensor core operations may be required.',
      occurrences: wmmaFeatures.length,
    });
  }

  return items;
}

function buildLibraryRecommendation(category: FeatureCategory, count: number): string {
  switch (category) {
    case 'cublas':
      return `Replace cuBLAS handle and API calls with hipBLAS equivalents. Most calls are 1:1 replacements (e.g. cublasSgemm → hipblasSgemm). Review ${count} occurrence${count > 1 ? 's' : ''}.`;
    case 'host_curand':
    case 'device_curand':
      return `Replace cuRAND API calls with hipRAND. Both host-side (curandCreateGenerator → hiprandCreateGenerator) and device-side (curand_init → hiprand_init) have direct equivalents. Review ${count} occurrence${count > 1 ? 's' : ''}.`;
    case 'cudnn':
      return `Migrate cuDNN calls to MIOpen. API signatures differ significantly — each call needs manual conversion. Create a wrapper layer to isolate the migration impact. Review ${count} occurrence${count > 1 ? 's' : ''}.`;
    case 'tensorrt':
      return `TensorRT has no HIP equivalent. Evaluate MIGraphX for inference workloads or ONNX Runtime with ROCm EP. Plan for a phased architectural redesign. Review ${count} occurrence${count > 1 ? 's' : ''}.`;
    default:
      return `Research the ROCm equivalent for ${category} and plan the migration. Review ${count} occurrence${count > 1 ? 's' : ''}.`;
  }
}

// ────────────────────────────────────────────────────────
//  4. AMD Compatibility
// ────────────────────────────────────────────────────────

function buildAmdCompatibility(features: DetectedFeature[]): AmdCompatibilityItem[] {
  const items: AmdCompatibilityItem[] = [];

  // Shared memory
  const smCount = features.filter(f => f.category === 'shared_memory').length;
  if (smCount > 0) {
    items.push({
      feature: 'Shared Memory',
      severity: 'Info',
      explanation: `${smCount} static shared memory declaration${smCount > 1 ? 's' : ''} (__shared__). HIP supports the same __shared__ qualifier with identical semantics.`,
      whyMatters: 'AMD GPUs have a different shared memory architecture — while __shared__ works identically in HIP, bank conflicts and alignment requirements differ between NVIDIA and AMD hardware.',
      recommendedFix: 'No changes required — __shared__ maps directly to HIP. Verify alignment requirements if using vector types (e.g. double4, float4).',
      expectedImpact: 'None — shared memory is fully compatible. Performance may vary slightly due to GPU-specific bank conflict behavior.',
      referenceCategory: 'HIP Shared Memory',
      occurrences: smCount,
    });
  }

  // Dynamic shared memory
  const dynSmCount = features.filter(f => f.category === 'dynamic_shared_memory').length;
  if (dynSmCount > 0) {
    items.push({
      feature: 'Dynamic Shared Memory',
      severity: 'Warning',
      explanation: `${dynSmCount} dynamic shared memory usage${dynSmCount > 1 ? 's' : ''} detected. HIP supports extern __shared__ but the launch-time size specification syntax differs.`,
      whyMatters: 'Dynamic shared memory is allocated at kernel launch time. The HIP launch parameter uses a different specification mechanism than CUDA — the size must be passed as the third argument to hipLaunchKernelGGL rather than the kernel\'s <<<>>> syntax.',
      recommendedFix: 'Verify that dynamic shared memory size is passed correctly in hipLaunchKernelGGL. The third kernel launch parameter maps directly to the shared memory byte count.',
      expectedImpact: 'Low — syntax change only. Semantics are identical once the size is correctly passed.',
      referenceCategory: 'HIP Dynamic Shared Memory',
      occurrences: dynSmCount,
    });
  }

  // Warp intrinsics
  const warpFeatures = features.filter(f => f.category === 'warp_intrinsic');
  if (warpFeatures.length > 0) {
    const unique = new Set(warpFeatures.map(f => f.feature)).size;
    items.push({
      feature: 'Warp-Level Intrinsics',
      severity: 'Warning',
      explanation: `${unique} unique warp intrinsic type${unique > 1 ? 's' : ''} detected (${warpFeatures.length} total occurrences). Most __shfl* and __ballot* intrinsics work in HIP, but AMD warp size is 64 (vs 32 on NVIDIA). __match_any_sync and __match_all_sync have no HIP equivalent.`,
      whyMatters: 'AMD GPUs have a warp size of 64 threads (wavefronts) compared to NVIDIA\'s 32-thread warps. This affects warp-level intrinsics that assume a specific warp size, such as __shfl_down_sync, __ballot_sync, and warp-size-dependent shared memory indexing.',
      recommendedFix: 'Test each intrinsic on target AMD hardware. For warp-size-dependent code, add explicit warp-size checks using warpSize or refactor to avoid assuming 32-thread warps. Replace __match_any_sync/__match_all_sync with shared memory comparisons.',
      expectedImpact: 'Moderate — most intrinsics work but correctness depends on warp size assumptions. Performance may vary significantly.',
      referenceCategory: 'HIP Warp Intrinsics',
      occurrences: warpFeatures.length,
    });
  }

  // Atomic operations
  const atomicCount = features.filter(f => f.category === 'atomic_operation').length;
  if (atomicCount > 0) {
    items.push({
      feature: 'Atomic Operations',
      severity: 'Info',
      explanation: `${atomicCount} atomic operation${atomicCount > 1 ? 's' : ''} detected. HIP supports all standard atomic operations (atomicAdd, atomicSub, atomicExch, atomicMin, atomicMax, atomicAnd, atomicOr, atomicXor, atomicCAS).`,
      whyMatters: 'Atomic operations are critical for correctness in concurrent GPU kernels. While all standard CUDA atomics have HIP equivalents, system-scoped atomics (e.g. atomicAdd_system) and 64-bit atomics may have different performance characteristics on AMD hardware.',
      recommendedFix: 'No changes required for standard atomics. Verify that system-scoped atomics (e.g. atomicAdd_system) are supported on your target AMD GPU architecture.',
      expectedImpact: 'Minimal — standard atomics are fully compatible. 64-bit and system-scoped atomics may have different performance profiles on AMD hardware.',
      referenceCategory: 'HIP Atomics',
      occurrences: atomicCount,
    });
  }

  // CUDA Graphs
  const graphFeatures = features.filter(f => f.category === 'cuda_graph');
  if (graphFeatures.length > 0) {
    const unique = new Set(graphFeatures.map(f => f.feature)).size;
    items.push({
      feature: 'CUDA Graphs',
      severity: 'Error',
      explanation: `${unique} unique CUDA Graph API call${unique > 1 ? 's' : ''} detected (${graphFeatures.length} total occurrences). HIP has graph support since ROCm 5.3, but not all node types are supported.`,
      whyMatters: 'CUDA Graphs enable kernel launch overhead reduction through graph-based execution. HIP Graph support is still maturing — event record/wait, memory allocation, and nested graph node types may not be available.',
      recommendedFix: 'Replace cudaGraph*/cuGraph* with hipGraph* equivalents where available. For unsupported node types (event record/wait, mem alloc/free, nested graphs), refactor to sequential kernel launches with explicit stream synchronization.',
      expectedImpact: 'Significant — graph nodes without HIP equivalents require architectural refactoring. Expect reduced graph optimisation benefit on AMD until full graph API parity is achieved.',
      referenceCategory: 'HIP Graph API',
      occurrences: graphFeatures.length,
    });
  }

  // Cooperative groups
  const cgFeatures = features.filter(f => f.category === 'cooperative_group');
  if (cgFeatures.length > 0) {
    const unique = new Set(cgFeatures.map(f => f.feature)).size;
    items.push({
      feature: 'Cooperative Groups',
      severity: 'Warning',
      explanation: `${unique} unique cooperative group type${unique > 1 ? 's' : ''} detected (${cgFeatures.length} total occurrences). Basic groups (this_thread_block, tiled_partition) work in HIP. Advanced partitioning (labeled_partition, binary_partition) needs verification.`,
      whyMatters: 'Cooperative groups provide a flexible synchronization model for threads within and across thread blocks. Advanced partitioning methods like labeled_partition and binary_partition may have subtly different semantics in HIP, potentially causing correctness issues.',
      recommendedFix: 'Test each cooperative group type on target AMD hardware. For advanced partitions (labeled_partition, binary_partition), verify behavior against CUDA baseline or refactor to use basic tile partitioning which has proven HIP support.',
      expectedImpact: 'Moderate — basic groups are compatible, but advanced partitioning requires behavioural verification. Incorrect partitioning can lead to data races or deadlocks.',
      referenceCategory: 'HIP Cooperative Groups',
      occurrences: cgFeatures.length,
    });
  }

  // Half precision
  const halfFeatures = features.filter(f =>
    f.feature === '__half' || f.feature === '__half2' ||
    f.feature.includes('__half') || f.feature === 'half' ||
    f.feature === 'half2'
  );
  if (halfFeatures.length > 0) {
    items.push({
      feature: 'Half Precision',
      severity: 'Info',
      explanation: `${halfFeatures.length} half-precision usage${halfFeatures.length > 1 ? 's' : ''} detected. HIP supports half precision (__half / __half2) with identical type definitions in hip_fp16.h.`,
      whyMatters: 'Half-precision (fp16) types are used for memory-efficient storage and accelerated computation on GPUs with tensor core support. Including the wrong header or using incompatible half types will cause compilation errors.',
      recommendedFix: 'Replace #include <cuda_fp16.h> with #include <hip/hip_fp16.h>. The __half and __half2 type definitions and arithmetic operators are identical between CUDA and HIP.',
      expectedImpact: 'None — header path change only. Type semantics and arithmetic behaviour are identical.',
      referenceCategory: 'HIP Half Precision',
      occurrences: halfFeatures.length,
    });
  }

  // Texture references
  const texFeatures = features.filter(f => f.category === 'texture_reference');
  if (texFeatures.length > 0) {
    const unique = new Set(texFeatures.map(f => f.feature)).size;
    items.push({
      feature: 'Texture References',
      severity: 'Warning',
      explanation: `${unique} unique texture feature${unique > 1 ? 's' : ''} detected (${texFeatures.length} total occurrences). Texture objects and references generally work in HIP but the binding API may differ.`,
      whyMatters: 'Texture objects and texture references are used for optimized image/sample lookups in GPU kernels. The HIP texture API is similar but not identical — incorrect bindings or unsupported address modes can cause runtime errors or visual artifacts.',
      recommendedFix: 'Replace cudaCreateTextureObject with hipCreateTextureObject, cudaBindTexture with hipBindTexture, and cudaUnbindTexture with hipUnbindTexture. Verify that tex1Dfetch, tex1D, tex2D, tex3D, and texCubemap device functions work identically on AMD hardware.',
      expectedImpact: 'Low — most texture APIs have direct HIP equivalents. Verify texture address modes (clamp, wrap, mirror) and filtering modes (linear, nearest) match CUDA runtime behaviour on target AMD GPU.',
      referenceCategory: 'HIP Texture API',
      occurrences: texFeatures.length,
    });
  }

  return items;
}

// ────────────────────────────────────────────────────────
//  5. Manual Review (reused from assessment)
// ────────────────────────────────────────────────────────

function buildManualReview(assessment: MigrationAssessment): ManualReviewItem[] {
  return assessment.summary.manualReviewItems;
}

// ────────────────────────────────────────────────────────
//  6. Code Changes
// ────────────────────────────────────────────────────────

/**
 * Construct a representative CUDA source line showing the API in typical usage,
 * and its HIP equivalent after translation.
 *
 * Uses known calling patterns for common APIs and falls back to a generic
 * `apiName(...)` pattern for unrecognised ones.
 */
function buildSampleLines(original: string, replacement: string): { sampleLine: string; hipLine: string } {
  // Known calling patterns for common CUDA APIs
  const samplePatterns: Record<string, string> = {
    // ── Memory APIs ──
    cudaMalloc:             'cudaMalloc(&d_ptr, size * sizeof(float));',
    cudaMallocHost:         'cudaMallocHost(&h_ptr, size * sizeof(float));',
    cudaMallocManaged:      'cudaMallocManaged(&ptr, size * sizeof(float));',
    cudaMallocPitch:        'cudaMallocPitch(&d_arr, &pitch, width * sizeof(float), height);',
    cudaMallocArray:        'cudaMallocArray(&cu_array, &channelDesc, width, height);',
    cudaMalloc3D:           'cudaMalloc3D(&pitchedDevPtr, &extent);',
    cudaFree:               'cudaFree(d_ptr);',
    cudaFreeHost:           'cudaFreeHost(h_ptr);',
    cudaMemcpy:             'cudaMemcpy(d_ptr, h_ptr, size, cudaMemcpyHostToDevice);',
    cudaMemcpyAsync:        'cudaMemcpyAsync(d_ptr, h_ptr, size, cudaMemcpyHostToDevice, stream);',
    cudaMemcpy2D:           'cudaMemcpy2D(d_ptr, dpitch, h_ptr, hpitch, width, height, cudaMemcpyHostToDevice);',
    cudaMemcpyToSymbol:     'cudaMemcpyToSymbol(sym, &h_val, sizeof(h_val));',
    cudaMemcpyFromSymbol:   'cudaMemcpyFromSymbol(&h_val, sym, sizeof(h_val));',
    cudaMemset:             'cudaMemset(d_ptr, 0, size);',
    cudaMemsetAsync:        'cudaMemsetAsync(d_ptr, 0, size, stream);',
    cudaMemGetInfo:         'cudaMemGetInfo(&free, &total);',
    // ── Stream APIs ──
    cudaStreamCreate:       'cudaStreamCreate(&stream);',
    cudaStreamCreateWithFlags:'cudaStreamCreateWithFlags(&stream, cudaStreamNonBlocking);',
    cudaStreamDestroy:      'cudaStreamDestroy(stream);',
    cudaStreamSynchronize:  'cudaStreamSynchronize(stream);',
    cudaStreamWaitEvent:    'cudaStreamWaitEvent(stream, event, 0);',
    // ── Event APIs ──
    cudaEventCreate:        'cudaEventCreate(&event);',
    cudaEventDestroy:       'cudaEventDestroy(event);',
    cudaEventRecord:        'cudaEventRecord(event, stream);',
    cudaEventSynchronize:   'cudaEventSynchronize(event);',
    cudaEventElapsedTime:   'cudaEventElapsedTime(&ms, start, stop);',
    // ── Device Management ──
    cudaSetDevice:          'cudaSetDevice(deviceId);',
    cudaGetDevice:          'cudaGetDevice(&deviceId);',
    cudaGetDeviceCount:     'cudaGetDeviceCount(&count);',
    cudaGetDeviceProperties:'cudaGetDeviceProperties(&prop, deviceId);',
    cudaDeviceSynchronize:  'cudaDeviceSynchronize();',
    cudaDeviceReset:        'cudaDeviceReset();',
    cudaDeviceGetAttribute: 'cudaDeviceGetAttribute(&val, cudaDevAttrMaxThreadsPerBlock, device);',
    // ── Error Handling ──
    cudaGetLastError:       'cudaGetLastError();',
    cudaPeekAtLastError:    'cudaPeekAtLastError();',
    cudaGetErrorString:     'cudaGetErrorString(err);',
    cudaGetErrorName:       'cudaGetErrorName(err);',
    // ── Kernel Launch ──
    '<<<...>>>':            'kernel<<<grid, block, sharedMem, stream>>>(d_ptr, N);',
    // ── Occupancy ──
    cudaOccupancyMaxActiveBlocksPerMultiprocessor:
                            'cudaOccupancyMaxActiveBlocksPerMultiprocessor(&numBlocks, kernel, blockSize, smemSize);',
    // ── Texture ──
    cudaCreateTextureObject:'cudaCreateTextureObject(&texObj, &resDesc, &texDesc, nullptr);',
    cudaDestroyTextureObject:'cudaDestroyTextureObject(texObj);',
    cudaBindTexture:        'cudaBindTexture(nullptr, &texRef, d_ptr, &channelDesc, size);',
    // ── Profiling ──
    cudaProfilerStart:      'cudaProfilerStart();',
    cudaProfilerStop:       'cudaProfilerStop();',
    // ── Driver API ──
    cuInit:                 'cuInit(0);',
    cuCtxCreate:            'cuCtxCreate(&ctx, 0, device);',
    cuCtxDestroy:           'cuCtxDestroy(ctx);',
    cuModuleLoad:           'cuModuleLoad(&module, "kernel.ptx");',
    cuModuleGetFunction:    'cuModuleGetFunction(&kernel, module, "myKernel");',
    cuLaunchKernel:         'cuLaunchKernel(kernel, gridX, gridY, gridZ, blockX, blockY, blockZ, smem, stream, args, nullptr);',
    cuMemAlloc:             'cuMemAlloc(&d_ptr, size);',
    cuMemFree:              'cuMemFree(d_ptr);',
    cuMemcpyHtoD:           'cuMemcpyHtoD(d_ptr, h_ptr, size);',
    cuMemcpyDtoH:           'cuMemcpyDtoH(h_ptr, d_ptr, size);',
    // ── CUDA Graph ──
    cuGraphCreate:          'cuGraphCreate(&graph, 0);',
    cuGraphDestroy:         'cuGraphDestroy(graph);',
    cuGraphInstantiate:     'cuGraphInstantiate(&exec, graph, nullptr, nullptr, 0);',
    cuGraphLaunch:          'cuGraphLaunch(exec, stream);',
    cuGraphAddKernelNode:   'cuGraphAddKernelNode(&node, graph, nullptr, 0, &nodeParams);',
  };

  const sample = samplePatterns[original] ?? `${original}(...);`;
  const hip = samplePatterns[original]
    ? sample.replace(original, replacement)
    : `${replacement}(...);`;

  return { sampleLine: sample, hipLine: hip };
}

function buildCodeChanges(features: DetectedFeature[]): CodeChangeItem[] {
  const changes = new Map<string, { lines: Set<number>; count: number; replacement: string }>();

  for (const feat of features) {
    // Only include features that have a known mapping
    const apiName = feat.feature;

    if (apiName === 'cuda_unknown' || apiName === 'cu_library_api') continue;

    const mapping = KNOWN_API_MAP[apiName];
    if (!mapping && !feat.suggestion) continue;

    const hipName = feat.suggestion || mapping?.hip || '';

    if (!hipName) continue;

    if (!changes.has(apiName)) {
      changes.set(apiName, { lines: new Set(), count: 0, replacement: hipName });
    }

    const entry = changes.get(apiName)!;
    entry.lines.add(feat.line);
    entry.count++;
  }

  const items: CodeChangeItem[] = [];
  for (const [original, data] of changes) {
    const { sampleLine, hipLine } = buildSampleLines(original, data.replacement);
    items.push({
      original,
      replacement: data.replacement,
      lineNumbers: [...data.lines].sort((a, b) => a - b),
      occurrences: data.count,
      sampleLine,
      hipLine,
    });
  }

  return items.sort((a, b) => a.lineNumbers[0] - b.lineNumbers[0]);
}

// ────────────────────────────────────────────────────────
//  7. Fixup Hints
// ────────────────────────────────────────────────────────

function buildFixupHints(features: DetectedFeature[]): FixupHint[] {
  const hints: FixupHint[] = [];

  // Track which categories we've already generated hints for
  const handledCategories = new Set<FeatureCategory>();

  // Group features by category for hint generation
  const groupedByCategory = new Map<FeatureCategory, DetectedFeature[]>();
  for (const feat of features) {
    if (!FIXUP_HINT_CATEGORIES.includes(feat.category)) continue;
    if (!groupedByCategory.has(feat.category)) {
      groupedByCategory.set(feat.category, []);
    }
    groupedByCategory.get(feat.category)!.push(feat);
  }

  for (const [category, catFeatures] of groupedByCategory) {
    if (handledCategories.has(category)) continue;
    handledCategories.add(category);

    const uniqueApis = new Set(catFeatures.map(f => f.feature)).size;
    const totalOccurrences = catFeatures.length;

    switch (category) {
      case 'cuda_graph': {
        hints.push({
          feature: 'CUDA Graph APIs',
          category: 'cuda_graph',
          priority: 'high',
          suggestion: `Replace cuGraphCreate/hipGraphCreate and related graph APIs. ${uniqueApis} unique graph API type${uniqueApis > 1 ? 's' : ''} detected over ${totalOccurrences} line${totalOccurrences > 1 ? 's' : ''}. For node types without HIP equivalents (event record/wait, mem alloc/free), refactor to sequential kernel launches with explicit stream synchronization. See ROCm documentation for hipGraph* API surface.`,
        });
        break;
      }
      case 'wmma': {
        hints.push({
          feature: 'WMMA / nvcuda::wmma',
          category: 'wmma',
          priority: 'high',
          suggestion: `Replace nvcuda::wmma fragments with rocWMMA. ${uniqueApis} unique WMMA feature${uniqueApis > 1 ? 's' : ''} detected. For matrix multiply-accumulate operations, replace wmma::fragment with rocWMMA::fragment and wmma::load_matrix_sync with rocWMMA::load_matrix_sync. Test fp16 accuracy — rocWMMA may produce slightly different results.`,
        });
        break;
      }
      case 'warp_intrinsic': {
        const apiList = [...new Set(catFeatures.map(f => f.feature))].sort();
        hints.push({
          feature: 'Warp-Level Intrinsics',
          category: 'warp_intrinsic',
          priority: 'high',
          suggestion: `Review ${uniqueApis} warp intrinsic type${uniqueApis > 1 ? 's' : ''} for AMD warp size (64 vs 32): ${apiList.join(', ')}. Add explicit warp-size checks using warpSize or refactor to avoid size assumptions. __match_*_sync has no HIP equivalent — refactor to use shared memory and comparisons instead.`,
        });
        break;
      }
      case 'cooperative_group': {
        hints.push({
          feature: 'Cooperative Groups',
          category: 'cooperative_group',
          priority: 'medium',
          suggestion: `Test cooperative group behavior on AMD hardware. ${uniqueApis} unique group type${uniqueApis > 1 ? 's' : ''} detected. Basic groups (this_thread_block, tiled_partition) should work. For labeled_partition and binary_partition, verify against HIP behavior or refactor to basic partitioning.`,
        });
        break;
      }
      case 'texture_reference': {
        hints.push({
          feature: 'Texture References',
          category: 'texture_reference',
          priority: 'medium',
          suggestion: `Verify ${totalOccurrences} texture reference${totalOccurrences > 1 ? 's' : ''} against HIP documentation. Replace cudaCreateTextureObject with hipCreateTextureObject. Test texture sampling — address modes (clamp, wrap, mirror) and filtering (linear, nearest) may differ subtly between CUDA and HIP runtime.`,
        });
        break;
      }
      case 'cublas': {
        hints.push({
          feature: 'cuBLAS',
          category: 'cublas',
          priority: 'high',
          suggestion: `Replace cuBLAS handle and API calls with hipBLAS. ${totalOccurrences} cuBLAS call${totalOccurrences > 1 ? 's' : ''} detected. Use cublasHandle_t → hipblasHandle_t and cublasCreate → hipblasCreate. Most math operations (gemm, gemv, trsm) have direct 1:1 mappings. Verify that hipBLAS supports the same data types (fp16, bf16, tf32).`,
        });
        break;
      }
      case 'cudnn': {
        hints.push({
          feature: 'cuDNN',
          category: 'cudnn',
          priority: 'high',
          suggestion: `Migrate cuDNN to MIOpen. ${totalOccurrences} cuDNN call${totalOccurrences > 1 ? 's' : ''} detected. API signatures differ — each call needs manual conversion. Create a wrapper layer to isolate migration impact. Common mappings: cudnnCreate → miopenCreate, cudnnConvolutionForward → miopenConvolutionForward. Verify that MIOpen supports all required operation modes.`,
        });
        break;
      }
      case 'tensorrt': {
        hints.push({
          feature: 'TensorRT',
          category: 'tensorrt',
          priority: 'critical',
          suggestion: `TensorRT has no direct HIP equivalent. ${totalOccurrences} TensorRT API call${totalOccurrences > 1 ? 's' : ''} detected. Options: (1) MIGraphX — AMD's inference optimization library, (2) ONNX Runtime with ROCm execution provider, (3) Manual kernel fusion. Plan for a phased architectural redesign with performance regression testing at each step.`,
        });
        break;
      }
      case 'device_curand':
      case 'host_curand': {
        const side = category === 'device_curand' ? 'device' : 'host';
        hints.push({
          feature: `cuRAND (${side})`,
          category,
          priority: 'medium',
          suggestion: `Replace cuRAND ${side}-side APIs with hipRAND. ${totalOccurrences} call${totalOccurrences > 1 ? 's' : ''} detected. ${side === 'device' ? 'curand_init(seed, subsequence, offset) → hiprand_init(seed, subsequence, offset)' : 'curandCreateGenerator → hiprandCreateGenerator'}. Verify that random number distributions produce statistically equivalent results.`,
        });
        break;
      }
    }
  }

  // Add a hint for unknown symbols if present
  const unknownCount = features.filter(f => f.feature === 'cuda_unknown').length;
  if (unknownCount > 0) {
    hints.push({
      feature: 'Unrecognized CUDA Symbols',
      category: 'runtime_api',
      priority: 'high',
      suggestion: `${unknownCount} unrecognized CUDA symbol${unknownCount > 1 ? 's' : ''} detected. These do not match known CUDA API patterns and require individual research. For each occurrence: (1) identify the symbol's purpose, (2) search for corresponding HIP/ROCm API, (3) if no equivalent exists, design a replacement using available ROCm primitives.`,
    });
  }

  return hints;
}

// ────────────────────────────────────────────────────────
//  8. Migration Roadmap
// ────────────────────────────────────────────────────────

/**
 * Build an ordered step-by-step migration roadmap based on the detected CUDA features.
 *
 * Each step represents a concrete action the developer must take. Steps are ordered
 * from automatic code translation through manual review, compilation, testing, and
 * benchmarking. Steps for features that were not detected are omitted, keeping the
 * roadmap focused on what actually needs doing.
 */
function buildMigrationRoadmap(
  features: DetectedFeature[],
  summary: MigrationSummary,
): RoadmapStep[] {
  const steps: RoadmapStep[] = [];
  let stepNum = 0;

  // Helper to push a step
  function push(
    title: string,
    description: string,
    priority: RoadmapStep['priority'],
    estimatedEffort: string,
    type_: RoadmapStep['type'],
    status: RoadmapStep['status'],
  ) {
    stepNum++;
    steps.push({ stepNumber: stepNum, title, description, priority, estimatedEffort, type: type_, status });
  }

  // ── 1. Replace Runtime APIs ──
  const runtimeFeatureCount = features.filter(f =>
    ['runtime_api', 'memory_api', 'stream', 'event'].includes(f.category)
    && f.feature !== 'cuda_runtime_api'
    && f.feature !== 'cuda_unknown'
    && f.feature !== 'cu_library_api'
  ).length;
  if (runtimeFeatureCount > 0) {
    const knownCount = features.filter(f =>
      ['runtime_api', 'memory_api', 'stream', 'event'].includes(f.category)
      && f.feature !== 'cuda_runtime_api'
      && f.feature !== 'cuda_unknown'
      && f.feature !== 'cu_library_api'
      && KNOWN_API_MAP[f.feature]
    ).length;
    const allKnown = knownCount === runtimeFeatureCount;
    push(
      'Replace Runtime APIs',
      `Replace ${runtimeFeatureCount} CUDA runtime API call${runtimeFeatureCount > 1 ? 's' : ''} with HIP equivalents. ${
        allKnown
          ? 'All detected APIs have known HIP mappings — automated find-and-replace.'
          : `${knownCount} of ${runtimeFeatureCount} have known mappings; ${runtimeFeatureCount - knownCount} require manual research.`
      }`,
      allKnown ? 'Low' : 'High',
      allKnown ? '< 5 minutes' : `${runtimeFeatureCount - knownCount} minutes per unknown API`,
      allKnown ? 'Automatic' : 'Manual',
      'Pending',
    );
  }

  // ── 2. CUDA Libraries ──
  const libraryCategories: FeatureCategory[] = ['cublas', 'host_curand', 'device_curand', 'cudnn', 'tensorrt'];
  for (const cat of libraryCategories) {
    const libFeatures = features.filter(f => f.category === cat);
    if (libFeatures.length === 0) continue;

    const displayName = cat === 'cublas' ? 'cuBLAS → hipBLAS'
      : cat === 'host_curand' ? 'cuRAND (host) → hipRAND'
      : cat === 'device_curand' ? 'cuRAND (device) → hipRAND'
      : cat === 'cudnn' ? 'cuDNN → MIOpen'
      : cat === 'tensorrt' ? 'TensorRT → MIGraphX/ONNX Runtime'
      : cat;

    const amdInfo = LIBRARY_AMD_MAP[cat];
    const isAutomatic = amdInfo?.migrationType === 'Automatic';
    const count = libFeatures.length;

    let priority: RoadmapStep['priority'] = 'Medium';
    let effort = '30 minutes';
    let description = '';

    if (cat === 'tensorrt') {
      priority = 'Critical';
      effort = 'Several weeks';
      description = `${count} TensorRT API call${count > 1 ? 's' : ''} detected. No direct HIP equivalent — requires architectural redesign using MIGraphX or ONNX Runtime with ROCm EP.`;
    } else if (cat === 'cudnn') {
      priority = 'High';
      effort = '2–8 hours';
      description = `${count} cuDNN call${count > 1 ? 's' : ''} detected. Migrate to MIOpen — API signatures differ significantly; each call needs manual conversion.`;
    } else if (isAutomatic) {
      priority = 'Low';
      effort = '< 15 minutes';
      description = `${count} ${displayName.split(' →')[0]} call${count > 1 ? 's' : ''} detected. Replace with ${amdInfo!.equivalent} — API signatures are nearly identical.`;
    }

    push(
      `Replace ${displayName}`,
      description,
      priority,
      effort,
      isAutomatic ? 'Automatic' : 'Manual',
      'Pending',
    );
  }

  // ── 3. WMMA / Tensor Core Operations ──
  const wmmaFeatures = features.filter(f => f.category === 'wmma');
  if (wmmaFeatures.length > 0) {
    const unique = new Set(wmmaFeatures.map(f => f.feature)).size;
    push(
      'Port WMMA / Tensor Core Operations',
      `${unique} unique WMMA feature${unique > 1 ? 's' : ''} detected (${wmmaFeatures.length} total occurrences). nvcuda::wmma has no direct HIP equivalent. Replace with rocWMMA or hipTensor, or restructure to use rocBLAS level-3 operations.`,
      'High',
      '1–2 developer days',
      'Manual',
      'Pending',
    );
  }

  // ── 4. Review Kernel Configurations ──
  const kernelCount = features.filter(f => f.category === 'kernel_launch').length;
  if (kernelCount > 0) {
    push(
      'Review Kernel Launch Configurations',
      `Verify ${kernelCount} kernel launch configuration${kernelCount > 1 ? 's' : ''}. HIP's <<<>>> syntax maps to hipLaunchKernelGGL — confirm grid/block dimensions, shared memory size, and stream parameters are passed correctly.`,
      'Medium',
      `${kernelCount * 3} minutes`,
      'Manual',
      'Pending',
    );
  }

  // ── 5. Review Warp Intrinsics ──
  const warpFeatures = features.filter(f => f.category === 'warp_intrinsic');
  if (warpFeatures.length > 0) {
    const unique = new Set(warpFeatures.map(f => f.feature)).size;
    push(
      'Review Warp-Level Intrinsics',
      `${unique} unique warp intrinsic type${unique > 1 ? 's' : ''} detected (${warpFeatures.length} total occurrences). AMD warp size is 64 (vs 32 on NVIDIA). Test each intrinsic for correctness. __match_*_sync has no HIP equivalent — refactor to use shared memory.`,
      'High',
      `${unique * 10} minutes`,
      'Manual',
      'Pending',
    );
  }

  // ── 6. Validate Cooperative Groups ──
  const cgFeatures = features.filter(f => f.category === 'cooperative_group');
  if (cgFeatures.length > 0) {
    const unique = new Set(cgFeatures.map(f => f.feature)).size;
    push(
      'Validate Cooperative Groups',
      `${unique} unique cooperative group type${unique > 1 ? 's' : ''} detected (${cgFeatures.length} total occurrences). Basic groups (this_thread_block, tiled_partition) work in HIP. Advanced partitions (labeled_partition, binary_partition) need behavioral verification on AMD hardware.`,
      'Medium',
      `${unique * 20} minutes`,
      'Manual',
      'Pending',
    );
  }

  // ── 7. Migrate CUDA Graphs ──
  const graphFeatures = features.filter(f => f.category === 'cuda_graph');
  if (graphFeatures.length > 0) {
    const unique = new Set(graphFeatures.map(f => f.feature)).size;
    push(
      'Migrate CUDA Graph Operations',
      `${unique} unique CUDA Graph API call${unique > 1 ? 's' : ''} detected (${graphFeatures.length} total occurrences). Replace with hipGraph* equivalents. For unsupported node types (event record/wait, mem alloc/free, nested graphs), refactor to sequential kernel launches with stream synchronization.`,
      'High',
      `${unique * 30} minutes`,
      'Manual',
      'Pending',
    );
  }

  // ── 8. Handle Unknown Symbols ──
  const unknownCount = summary.unknownSymbolCount;
  if (unknownCount > 0) {
    push(
      'Resolve Unknown CUDA Symbols',
      `${unknownCount} unrecognized CUDA symbol${unknownCount > 1 ? 's' : ''} detected that do not match known API patterns. Research each symbol individually — check ROCm documentation, HIP header files, or community resources for equivalents.`,
      'High',
      `${unknownCount * 15} minutes`,
      'Manual',
      'Pending',
    );
  }

  // ── 9. Fix Texture References ──
  const texFeatures = features.filter(f => f.category === 'texture_reference');
  if (texFeatures.length > 0) {
    push(
      'Update Texture References',
      `${texFeatures.length} texture reference${texFeatures.length > 1 ? 's' : ''} detected. Replace cudaCreateTextureObject with hipCreateTextureObject. Verify texture sampling behavior — address modes and filtering may differ subtly between CUDA and HIP runtime.`,
      'Medium',
      `${texFeatures.length * 5} minutes`,
      'Manual',
      'Pending',
    );
  }

  // ── 10. Dynamic Shared Memory ──
  const dynSmCount = features.filter(f => f.category === 'dynamic_shared_memory').length;
  if (dynSmCount > 0) {
    push(
      'Verify Dynamic Shared Memory',
      `${dynSmCount} dynamic shared memory usage${dynSmCount > 1 ? 's' : ''} detected. HIP supports extern __shared__ but verify the launch-time size parameter is passed correctly in hipLaunchKernelGGL.`,
      'Medium',
      `${dynSmCount * 5} minutes`,
      'Manual',
      'Pending',
    );
  }

  // ── 11. Compile with hipcc ──
  push(
    'Compile with hipcc',
    'Replace nvcc with hipcc as the compiler. Update Makefiles, CMakeLists.txt, or build scripts to use hipcc. Common changes: set CMAKE_CXX_COMPILER to hipcc, link against hiprtc, and adjust include paths from /usr/local/cuda to /opt/rocm.',
    'Medium',
    '30 minutes',
    'Manual',
    'Pending',
  );

  // ── 12. Run Unit Tests ──
  push(
    'Run Unit Tests',
    'Execute the full test suite on the migrated HIP code. Verify numerical correctness, boundary conditions, and error handling. Compare output against the original CUDA results to ensure bitwise (or near-bitwise for floating-point) equivalence.',
    'High',
    '1–2 hours',
    'Manual',
    'Pending',
  );

  // ── 13. Benchmark on AMD GPU ──
  push(
    'Benchmark on AMD GPU',
    'Profile the application on target AMD hardware. Measure kernel launch latency, memory throughput, and overall application performance. Compare against original CUDA baselines. Optimise kernel launch configurations (block size, grid size, occupancy) for AMD architecture.',
    'Medium',
    '2–8 hours',
    'Manual',
    'Pending',
  );

  return steps;
}

// ────────────────────────────────────────────────────────
//  Public API — Entry Point
// ────────────────────────────────────────────────────────

/**
 * Generate a complete Developer Report from the source analysis and migration assessment.
 *
 * @param analysis    The output of `analyzeSource()` from the source-analyzer.
 * @param assessment  The output of `generateMigrationAssessment()` from the migration engine.
 * @returns           A structured DeveloperReport object (pure data, no HTML).
 */
export function generateReport(
  analysis: SourceAnalysisResult,
  assessment: MigrationAssessment,
): DeveloperReport {
  const summary = buildMigrationSummary(analysis, assessment);
  return {
    metadata: {
      generatedAt: new Date().toISOString(),
      sourceLines: analysis.source.totalLines,
      fileName: analysis.source.fileName ?? null,
    },
    migrationSummary: summary,
    runtimeApiMigration: buildRuntimeApiMigration(analysis.features),
    cudaLibraryMigration: buildLibraryMigration(analysis.features),
    amdCompatibility: buildAmdCompatibility(analysis.features),
    manualReview: buildManualReview(assessment),
    codeChanges: buildCodeChanges(analysis.features),
    fixupHints: buildFixupHints(analysis.features),
    roadmap: buildMigrationRoadmap(analysis.features, summary),
  };
}