/**
 * Migration Intelligence Engine
 *
 * Consumes the output of the static CUDA source analyzer and generates an
 * engineering-focused migration assessment covering difficulty, ROCm readiness,
 * a prioritized roadmap, manual review detection, and a summary.
 *
 * Completely independent of the translation engine — no import from translator,
 * mappings, or AST-based analyzer modules.
 */

import type { SourceAnalysisResult, DetectedFeature, FeatureCategory } from './source-analyzer/types';

// ────────────────────────────────────────────────────────
//  Types
// ────────────────────────────────────────────────────────

export type MigrationDifficultyLabel = 'easy' | 'medium' | 'hard' | 'very_hard';

export interface MigrationDifficulty {
  label: MigrationDifficultyLabel;
  score: number;
  explanation: string;
  breakdown: DifficultyBreakdownItem[];
}

export interface DifficultyBreakdownItem {
  category: string;
  weight: number;
  reason: string;
}

export interface RocmReadinessCategory {
  category: string;
  score: number; // 0-100
  explanation: string;
}

export interface RocmReadiness {
  overall: number; // 0-100
  breakdown: RocmReadinessCategory[];
}

export interface RoadmapStep {
  step: number;
  title: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  estimatedEffort: 'minutes' | 'hours' | 'days' | 'weeks';
  reason: string;
  dependencies: string[];
  detectedItems: number;
}

export interface ManualReviewItem {
  feature: string;
  category: string;
  severity: 'info' | 'warning' | 'error';
  lineNumbers: number[];
  reason: string;
  recommendedAction: string;
  occurrences: number;
}

export interface CompatibilitySummary {
  runtimeApiCount: number;
  kernelCount: number;
  libraryTypes: string[];
  unknownSymbolCount: number;
  requiresManualReview: boolean;
  totalFeaturesToMigrate: number;
}

export interface MigrationAssessment {
  summary: {
    readinessScore: number;
    migrationDifficulty: MigrationDifficulty;
    roadmap: RoadmapStep[];
    compatibilitySummary: CompatibilitySummary;
    manualReviewItems: ManualReviewItem[];
  };
}

// ────────────────────────────────────────────────────────
//  Internal helpers
// ────────────────────────────────────────────────────────

/** Categories that represent NVIDIA library usage */
const LIBRARY_CATEGORIES: FeatureCategory[] = [
  'device_curand',
  'host_curand',
  'cublas',
  'cudnn',
  'tensorrt',
];

const HIGH_IMPACT_CATEGORIES: FeatureCategory[] = [
  'cuda_graph',
  'wmma',
  'warp_intrinsic',
  'cooperative_group',
  'texture_reference',
];

/**
 * Get unique feature names within a set of categories, ignoring catch-all entries.
 */
function getUniqueFeatures(
  features: DetectedFeature[],
  categories: FeatureCategory[],
): DetectedFeature[] {
  const seen = new Set<string>();
  return features.filter(f => {
    if (!categories.includes(f.category)) return false;
    // Skip catch-all / generic entries so we count real usage
    if (f.feature.endsWith('_api') || f.feature.endsWith('_unknown') || f.feature === 'cu_library_api') return false;
    const key = `${f.category}:${f.feature}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Get libraries detected in the source.
 */
function detectLibraries(features: DetectedFeature[]): string[] {
  const libs = new Set<string>();
  for (const f of features) {
    if (LIBRARY_CATEGORIES.includes(f.category)) {
      libs.add(f.category);
    }
  }
  return [...libs].sort();
}

/**
 * Count the number of unknown CUDA symbols (fallback catch-all matches).
 */
function countUnknownSymbols(features: DetectedFeature[]): number {
  return features.filter(f => f.feature === 'cuda_unknown').length;
}

/**
 * Count kernel launches
 */
function countKernelLaunches(features: DetectedFeature[]): number {
  return features.filter(f => f.category === 'kernel_launch').length;
}

/**
 * Count occurrences of each severity level in manual-review features.
 */
function countBySeverity(features: DetectedFeature[]): Record<string, number> {
  const counts: Record<string, number> = { info: 0, warning: 0, error: 0 };
  for (const f of features) {
    counts[f.severity] = (counts[f.severity] || 0) + 1;
  }
  return counts;
}

// ────────────────────────────────────────────────────────
//  1. Migration Difficulty Analysis
// ────────────────────────────────────────────────────────

function assessDifficulty(features: DetectedFeature[]): MigrationDifficulty {
  const breakdown: DifficultyBreakdownItem[] = [];
  let totalScore = 0;

  // Runtime API usage (unique non-catch-all runtime APIs)
  const runtimeFeatures = getUniqueFeatures(features, ['runtime_api']);
  const runtimeCount = runtimeFeatures.length;
  const runtimeWeight = Math.min(runtimeCount * 0.5, 10);
  if (runtimeCount > 0) {
    totalScore += runtimeWeight;
    breakdown.push({
      category: 'Runtime APIs',
      weight: runtimeWeight,
      reason: `${runtimeCount} unique runtime API${runtimeCount > 1 ? 's' : ''} used (weight: ${runtimeWeight.toFixed(1)})`,
    });
  }

  // Kernel launches
  const kernelCount = countKernelLaunches(features);
  const kernelWeight = kernelCount * 2;
  if (kernelCount > 0) {
    totalScore += kernelWeight;
    breakdown.push({
      category: 'CUDA Kernels',
      weight: kernelWeight,
      reason: `${kernelCount} kernel launch${kernelCount > 1 ? 'es' : ''} detected (weight: ${kernelWeight})`,
    });
  }

  // Shared memory
  const sharedMemCount = features.filter(f => f.category === 'shared_memory').length;
  const sharedMemWeight = sharedMemCount * 1;
  if (sharedMemCount > 0) {
    totalScore += sharedMemWeight;
    breakdown.push({
      category: 'Shared Memory',
      weight: sharedMemWeight,
      reason: `${sharedMemCount} static shared memory declaration${sharedMemCount > 1 ? 's' : ''} (weight: ${sharedMemWeight})`,
    });
  }

  // Dynamic shared memory
  const dynSharedMemCount = features.filter(f => f.category === 'dynamic_shared_memory').length;
  const dynSharedMemWeight = dynSharedMemCount * 3;
  if (dynSharedMemCount > 0) {
    totalScore += dynSharedMemWeight;
    breakdown.push({
      category: 'Dynamic Shared Memory',
      weight: dynSharedMemWeight,
      reason: `${dynSharedMemCount} dynamic shared memory usage${dynSharedMemCount > 1 ? 's' : ''} (weight: ${dynSharedMemWeight})`,
    });
  }

  // Warp-level intrinsics
  const warpFeatures = getUniqueFeatures(features, ['warp_intrinsic']);
  const warpCount = warpFeatures.length;
  const warpWeight = warpCount * 3;
  if (warpCount > 0) {
    totalScore += warpWeight;
    breakdown.push({
      category: 'Warp-Level Intrinsics',
      weight: warpWeight,
      reason: `${warpCount} unique warp intrinsic${warpCount > 1 ? 's' : ''} used (weight: ${warpWeight})`,
    });
  }

  // Cooperative groups
  const cgFeatures = getUniqueFeatures(features, ['cooperative_group']);
  const cgCount = cgFeatures.length;
  const cgWeight = cgCount * 4;
  if (cgCount > 0) {
    totalScore += cgWeight;
    breakdown.push({
      category: 'Cooperative Groups',
      weight: cgWeight,
      reason: `${cgCount} cooperative group feature${cgCount > 1 ? 's' : ''} detected (weight: ${cgWeight})`,
    });
  }

  // CUDA Graphs
  const graphFeatures = getUniqueFeatures(features, ['cuda_graph']);
  const graphCount = graphFeatures.length;
  const graphWeight = graphCount * 5;
  if (graphCount > 0) {
    totalScore += graphWeight;
    breakdown.push({
      category: 'CUDA Graphs',
      weight: graphWeight,
      reason: `${graphCount} CUDA Graph API call${graphCount > 1 ? 's' : ''} (weight: ${graphWeight})`,
    });
  }

  // WMMA
  const wmmaFeatures = getUniqueFeatures(features, ['wmma']);
  const wmmaCount = wmmaFeatures.length;
  const wmmaWeight = wmmaCount * 5;
  if (wmmaCount > 0) {
    totalScore += wmmaWeight;
    breakdown.push({
      category: 'WMMA / nvcuda::wmma',
      weight: wmmaWeight,
      reason: `${wmmaCount} WMMA feature${wmmaCount > 1 ? 's' : ''} detected (weight: ${wmmaWeight})`,
    });
  }

  // Texture references
  const texFeatures = getUniqueFeatures(features, ['texture_reference']);
  const texCount = texFeatures.length;
  const texWeight = texCount * 3;
  if (texCount > 0) {
    totalScore += texWeight;
    breakdown.push({
      category: 'Texture References',
      weight: texWeight,
      reason: `${texCount} unique texture feature${texCount > 1 ? 's' : ''} used (weight: ${texWeight})`,
    });
  }

  // NVIDIA Libraries
  const libsDetected = detectLibraries(features);
  const libCount = libsDetected.length;
  // TensorRT gets extra weight since it has no ROCm equivalent
  const hasTensorRT = libsDetected.includes('tensorrt');
  const libWeight = libCount * 2 + (hasTensorRT ? 5 : 0);
  if (libCount > 0) {
    totalScore += libWeight;
    breakdown.push({
      category: 'NVIDIA Libraries',
      weight: libWeight,
      reason: `${libCount} library type${libCount > 1 ? 's' : ''} detected: ${libsDetected.join(', ')}${hasTensorRT ? ' (TensorRT carries extra weight — no HIP equivalent)' : ''} (weight: ${libWeight})`,
    });
  }

  // Unknown CUDA symbols
  const unknownCount = countUnknownSymbols(features);
  const unknownWeight = unknownCount * 4;
  if (unknownCount > 0) {
    totalScore += unknownWeight;
    breakdown.push({
      category: 'Unknown CUDA Symbols',
      weight: unknownWeight,
      reason: `${unknownCount} unrecognized CUDA symbol${unknownCount > 1 ? 's' : ''} requiring research (weight: ${unknownWeight})`,
    });
  }

  // cuRAND (device + host)
  for (const cat of ['device_curand', 'host_curand'] as FeatureCategory[]) {
    const curandCount = getUniqueFeatures(features, [cat]).length;
    if (curandCount > 0) {
      totalScore += curandCount;
      breakdown.push({
        category: cat === 'device_curand' ? 'cuRAND (device)' : 'cuRAND (host)',
        weight: curandCount,
        reason: `${curandCount} ${cat === 'device_curand' ? 'device-side' : 'host-side'} cuRAND feature${curandCount > 1 ? 's' : ''} (weight: ${curandCount})`,
      });
    }
  }

  // cuBLAS
  const cublasCount = getUniqueFeatures(features, ['cublas']).length;
  if (cublasCount > 0) {
    totalScore += cublasCount * 1.5;
    breakdown.push({
      category: 'cuBLAS',
      weight: cublasCount * 1.5,
      reason: `${cublasCount} unique cuBLAS API call${cublasCount > 1 ? 's' : ''} (weight: ${(cublasCount * 1.5).toFixed(1)})`,
    });
  }

  // cuDNN
  const cudnnCount = getUniqueFeatures(features, ['cudnn']).length;
  if (cudnnCount > 0) {
    totalScore += cudnnCount * 1.5;
    breakdown.push({
      category: 'cuDNN',
      weight: cudnnCount * 1.5,
      reason: `${cudnnCount} unique cuDNN API call${cudnnCount > 1 ? 's' : ''} (weight: ${(cudnnCount * 1.5).toFixed(1)})`,
    });
  }

  // Memory APIs
  const memCount = getUniqueFeatures(features, ['memory_api']).length;
  if (memCount > 0) {
    totalScore += memCount * 0.3;
    breakdown.push({
      category: 'Memory APIs',
      weight: memCount * 0.3,
      reason: `${memCount} unique memory API call${memCount > 1 ? 's' : ''} (weight: ${(memCount * 0.3).toFixed(1)})`,
    });
  }

  // Determine label
  let label: MigrationDifficultyLabel;
  if (totalScore <= 8) label = 'easy';
  else if (totalScore <= 20) label = 'medium';
  else if (totalScore <= 40) label = 'hard';
  else label = 'very_hard';

  // Build explanation
  const explanation = buildDifficultyExplanation(label, totalScore, breakdown);

  return { label, score: Math.round(totalScore * 10) / 10, explanation, breakdown };
}

function buildDifficultyExplanation(
  label: MigrationDifficultyLabel,
  score: number,
  breakdown: DifficultyBreakdownItem[],
): string {
  const severityMap: Record<MigrationDifficultyLabel, string> = {
    easy: 'The project shows minimal CUDA-specific features and should migrate with straightforward API substitutions.',
    medium: 'Moderate CUDA usage detected. Most APIs have direct HIP equivalents, but some patterns may require attention.',
    hard: 'Significant CUDA depth detected. Several advanced features like warp intrinsics, cooperative groups, or NVIDIA libraries will require careful manual migration.',
    very_hard: 'Deep CUDA integration with multiple advanced features including CUDA Graphs, WMMA, TensorRT, or many unknown symbols. This migration requires substantial engineering effort and iterative testing.',
  };

  const topFactors = breakdown
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 4)
    .map(b => b.category);

  return `${severityMap[label]} Difficulty score: ${score.toFixed(1)}. Top contributing factors: ${topFactors.join(', ')}.`;
}

// ────────────────────────────────────────────────────────
//  2. ROCm Readiness
// ────────────────────────────────────────────────────────

function assessRocmReadiness(
  features: DetectedFeature[],
  _difficultyScore: number,
): RocmReadiness {
  const breakdown: RocmReadinessCategory[] = [];
  const allFeatures = features;

  // ── Runtime APIs readiness
  const runtimeFeatures = allFeatures.filter(f => f.category === 'runtime_api');
  const knownRuntime = runtimeFeatures.filter(f => !f.feature.endsWith('_unknown')).length;
  const totalRuntime = runtimeFeatures.length;
  const unknownRuntime = countUnknownSymbols(allFeatures);

  let runtimeScore = 100;
  if (totalRuntime > 0) {
    const knownRatio = knownRuntime / totalRuntime;
    runtimeScore = Math.round(knownRatio * 100);
    // Deduct additional for unknown symbols that signal gaps
    runtimeScore = Math.max(0, runtimeScore - unknownRuntime * 5);
  }
  breakdown.push({
    category: 'Runtime API Compatibility',
    score: runtimeScore,
    explanation: buildRuntimeExplanation(runtimeScore, knownRuntime, totalRuntime, unknownRuntime),
  });

  // ── CUDA Library Compatibility
  const libCategories = [...LIBRARY_CATEGORIES];
  let libScore = 100;
  const libDetails: string[] = [];
  let anyLibFound = false;

  for (const libCat of libCategories) {
    const libFeatures = allFeatures.filter(f => f.category === libCat);
    if (libFeatures.length === 0) continue;
    anyLibFound = true;

    switch (libCat) {
      case 'tensorrt':
        libScore -= 40; // No HIP equivalent
        libDetails.push('TensorRT has no ROCm equivalent (consider MIGraphX or ONNX Runtime)');
        break;
      case 'cudnn':
        libScore -= 10; // MIOpen exists but isn't a 1:1 match
        libDetails.push('cuDNN → MIOpen migration required (most APIs have equivalents, but verify coverage)');
        break;
      case 'cublas':
        libScore -= 5; // hipBLAS is very close
        libDetails.push('cuBLAS → hipBLAS (direct mapping for most APIs)');
        break;
      case 'device_curand':
      case 'host_curand':
        libScore -= 5; // hipRAND is very close
        libDetails.push(`cuRAND → hipRAND (direct mapping for ${libCat === 'device_curand' ? 'device' : 'host'}-side APIs)`);
        break;
    }
  }

  if (!anyLibFound) {
    libScore = 100;
    breakdown.push({
      category: 'CUDA Library Compatibility',
      score: 100,
      explanation: 'No NVIDIA libraries detected. No library migration required.',
    });
  } else {
    libScore = Math.max(0, libScore);
    breakdown.push({
      category: 'CUDA Library Compatibility',
      score: libScore,
      explanation: libDetails.join('; ') + `. Overall library readiness: ${libScore}/100.`,
    });
  }

  // ── Kernel Compatibility
  const kernelCount = countKernelLaunches(allFeatures);
  const warpCount = getUniqueFeatures(allFeatures, ['warp_intrinsic']).length;
  const cgCount = getUniqueFeatures(allFeatures, ['cooperative_group']).length;
  const smCount = allFeatures.filter(f => f.category === 'shared_memory').length;
  const dynSmCount = allFeatures.filter(f => f.category === 'dynamic_shared_memory').length;

  let kernelScore = 100;
  if (kernelCount > 0) {
    // Base deduction for kernel launches
    kernelScore -= Math.min(kernelCount * 3, 15);
  }
  if (warpCount > 0) {
    kernelScore -= warpCount * 8; // Warp intrinsics need careful per-instruction review
  }
  if (cgCount > 0) {
    kernelScore -= cgCount * 10; // Cooperative groups have nuanced HIP support
  }
  if (dynSmCount > 0) {
    kernelScore -= dynSmCount * 5;
  }
  kernelScore = Math.max(0, Math.min(100, kernelScore));

  const kernelDetails: string[] = [];
  if (kernelCount > 0) kernelDetails.push(`${kernelCount} kernel launch${kernelCount > 1 ? 'es' : ''}`);
  if (warpCount > 0) kernelDetails.push(`${warpCount} warp intrinsic type${warpCount > 1 ? 's' : ''}`);
  if (cgCount > 0) kernelDetails.push(`${cgCount} cooperative group type${cgCount > 1 ? 's' : ''}`);
  if (dynSmCount > 0) kernelDetails.push('dynamic shared memory usage');

  breakdown.push({
    category: 'Kernel Compatibility',
    score: kernelScore,
    explanation: kernelDetails.length > 0
      ? `Kernel-related patterns detected: ${kernelDetails.join(', ')}. HIP supports most kernel constructs, but warp intrinsics and cooperative groups may differ. Score: ${kernelScore}/100.`
      : 'No kernel launches detected. Kernel compatibility is not a concern.',
  });

  // ── Architecture Compatibility
  const deviceAttrCount = allFeatures.filter(f => f.category === 'device_attribute').length;
  const texCount = allFeatures.filter(f => f.category === 'texture_reference').length;
  const wmmaCount = getUniqueFeatures(allFeatures, ['wmma']).length;

  let archScore = 100;
  if (wmmaCount > 0) {
    archScore -= wmmaCount * 12; // WMMA needs significant rework
  }
  if (texCount > 0) {
    archScore -= texCount * 5; // Texture references mostly work but need binding changes
  }
  archScore = Math.max(0, Math.min(100, archScore));

  const archDetails: string[] = [];
  if (deviceAttrCount > 0) archDetails.push(`device attributes (__global__, __shared__, etc.) × ${deviceAttrCount}`);
  if (wmmaCount > 0) archDetails.push(`WMMA/nvcuda::wmma × ${wmmaCount}`);
  if (texCount > 0) archDetails.push(`texture references × ${texCount}`);

  breakdown.push({
    category: 'Architecture Compatibility',
    score: archScore,
    explanation: archDetails.length > 0
      ? `Architecture patterns: ${archDetails.join('; ')}. Core attributes (__global__, __device__) map directly. WMMA requires migration to rocWMMA/hipTensor. Score: ${archScore}/100.`
      : 'No architecture-specific patterns detected beyond basic device attributes.',
  });

  // ── Automatic Translation Coverage
  const allFeaturesCount = allFeatures.length;
  const autoTranslateCount = allFeatures.filter(f => !f.requiresManualReview).length;
  const autoPct = allFeaturesCount > 0 ? Math.round((autoTranslateCount / allFeaturesCount) * 100) : 100;
  const autoScore = autoPct;

  breakdown.push({
    category: 'Automatic Translation Coverage',
    score: autoScore,
    explanation: allFeaturesCount > 0
      ? `${autoTranslateCount} of ${allFeaturesCount} feature${allFeaturesCount > 1 ? 's' : ''} can be automatically translated (${autoPct}% coverage). Score: ${autoScore}/100.`
      : 'No features detected. Score: 100/100.',
  });

  // ── Unknown Symbols
  const unknownSymbols = allFeatures.filter(f => f.feature === 'cuda_unknown').length;
  let unknownScore = 100;
  if (unknownSymbols > 0) {
    unknownScore = Math.max(0, 100 - unknownSymbols * 10);
  }
  breakdown.push({
    category: 'Unknown Symbols',
    score: unknownScore,
    explanation: unknownSymbols > 0
      ? `${unknownSymbols} unknown CUDA symbol${unknownSymbols > 1 ? 's' : ''} detected. Each unknown symbol requires individual research. Score: ${unknownScore}/100.`
      : 'No unknown symbols detected. All CUDA symbols are recognized. Score: 100/100.',
  });

  // ── Manual Review Remaining
  const reviewFeatures = allFeatures.filter(f => f.requiresManualReview);
  const reviewCount = reviewFeatures.length;
  const severityCounts = countBySeverity(reviewFeatures);

  let reviewScore = 100;
  if (reviewCount > 0) {
    reviewScore -= severityCounts.error * 15;
    reviewScore -= severityCounts.warning * 8;
    reviewScore -= severityCounts.info * 2;
  }
  reviewScore = Math.max(0, Math.min(100, reviewScore));

  breakdown.push({
    category: 'Manual Review Remaining',
    score: reviewScore,
    explanation: reviewCount > 0
      ? `${reviewCount} feature${reviewCount > 1 ? 's' : ''} require${reviewCount > 1 ? '' : 's'} manual review ` +
        `(${severityCounts.error || 0} error${(severityCounts.error || 0) !== 1 ? 's' : ''}, ` +
        `${severityCounts.warning || 0} warning${(severityCounts.warning || 0) !== 1 ? 's' : ''}, ` +
        `${severityCounts.info || 0} info). ` +
        `Score: ${reviewScore}/100.`
      : 'No features require manual review. Score: 100/100.',
  });

  // ── Overall score (weighted average) ──
  const weights = {
    'Runtime API Compatibility': 0.20,
    'CUDA Library Compatibility': 0.15,
    'Kernel Compatibility': 0.15,
    'Architecture Compatibility': 0.10,
    'Automatic Translation Coverage': 0.10,
    'Unknown Symbols': 0.10,
    'Manual Review Remaining': 0.20,
  };

  let overall = 0;
  for (const b of breakdown) {
    overall += b.score * (weights[b.category as keyof typeof weights] || 0.20);
  }
  overall = Math.round(overall);

  return { overall, breakdown };
}

function buildRuntimeExplanation(
  score: number,
  known: number,
  total: number,
  unknown: number,
): string {
  if (total === 0) {
    return 'No runtime API calls detected. No migration needed for runtime APIs.';
  }
  const knownPct = Math.round((known / total) * 100);
  let msg = `${known} of ${total} runtime API call${total > 1 ? 's' : ''} have known HIP equivalents (${knownPct}% coverage).`;
  if (unknown > 0) {
    msg += ` ${unknown} unknown symbol${unknown > 1 ? 's' : ''} require${unknown > 1 ? '' : 's'} investigation.`;
  }
  msg += ` Score: ${score}/100.`;
  return msg;
}

// ────────────────────────────────────────────────────────
//  3. Migration Roadmap
// ────────────────────────────────────────────────────────

function generateRoadmap(features: DetectedFeature[]): RoadmapStep[] {
  const steps: RoadmapStep[] = [];
  const allFeatures = features;
  let stepNumber = 1;

  // Step 1: Runtime APIs (always present if any runtime APIs exist)
  const runtimeCount = allFeatures.filter(f => f.category === 'runtime_api').length;
  if (runtimeCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Replace CUDA Runtime APIs with HIP Equivalents',
      priority: 'critical',
      estimatedEffort: runtimeCount > 50 ? 'days' : runtimeCount > 20 ? 'hours' : 'minutes',
      reason: `${runtimeCount} runtime API call${runtimeCount > 1 ? 's' : ''} to migrate. Runtime APIs form the foundation of CUDA code and most have direct 1:1 HIP mappings.`,
      dependencies: [],
      detectedItems: runtimeCount,
    });
  }

  // Step 2: Memory management
  const memCount = allFeatures.filter(f => f.category === 'memory_api').length;
  if (memCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Migrate Memory Management APIs',
      priority: 'critical',
      estimatedEffort: memCount > 30 ? 'days' : memCount > 10 ? 'hours' : 'minutes',
      reason: `${memCount} memory API call${memCount > 1 ? 's' : ''} (cudaMalloc, cudaMemcpy, etc.). Memory allocation and data transfer patterns are foundational and must be correct.`,
      dependencies: ['Step 1: Replace CUDA Runtime APIs'],
      detectedItems: memCount,
    });
  }

  // Step 3: Streams and events
  const streamCount = allFeatures.filter(f => f.category === 'stream').length;
  const eventCount = allFeatures.filter(f => f.category === 'event').length;
  if (streamCount + eventCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Migrate Stream and Event Management',
      priority: 'high',
      estimatedEffort: (streamCount + eventCount) > 20 ? 'days' : 'hours',
      reason: `${streamCount} stream and ${eventCount} event API call${eventCount > 1 ? 's' : ''}. Streams and events have direct HIP equivalents but ordering semantics must be preserved.`,
      dependencies: ['Step 1: Replace CUDA Runtime APIs'],
      detectedItems: streamCount + eventCount,
    });
  }

  // Step 4: CUDA kernel launches
  const kernelCount = countKernelLaunches(allFeatures);
  if (kernelCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Convert Kernel Launch Syntax',
      priority: 'critical',
      estimatedEffort: kernelCount > 20 ? 'days' : kernelCount > 5 ? 'hours' : 'minutes',
      reason: `${kernelCount} kernel launch${kernelCount > 1 ? 'es' : ''} (<<<...>>> syntax). Convert to hipLaunchKernelGGL or HIP dynamic parallelism equivalents.`,
      dependencies: ['Step 1: Replace CUDA Runtime APIs'],
      detectedItems: kernelCount,
    });
  }

  // Step 5: NVIDIA Libraries
  const libsDetected = detectLibraries(allFeatures);
  if (libsDetected.length > 0) {
    const libDeps: string[] = [];
    for (const lib of libsDetected) {
      const libFeatures = allFeatures.filter(f => f.category === lib);
      libDeps.push(`${lib}: ${libFeatures.length} API call${libFeatures.length > 1 ? 's' : ''}`);
    }

    const hasTensorRT = libsDetected.includes('tensorrt');
    steps.push({
      step: stepNumber++,
      title: 'Replace NVIDIA Libraries with ROCm Alternatives',
      priority: 'high',
      estimatedEffort: hasTensorRT ? 'weeks' : libsDetected.length > 2 ? 'days' : 'hours',
      reason: `Libraries detected: ${libsDetected.join(', ')}. ${libDeps.join('; ')}.${hasTensorRT ? ' TensorRT has no direct HIP equivalent and requires architectural redesign (MIGraphX or ONNX Runtime).' : ''}`,
      dependencies: ['Step 1: Replace CUDA Runtime APIs', 'Step 4: Convert Kernel Launch Syntax'],
      detectedItems: libsDetected.length,
    });
  }

  // Step 6: Shared memory
  const smCount = allFeatures.filter(f => f.category === 'shared_memory').length;
  const dynSmCount = allFeatures.filter(f => f.category === 'dynamic_shared_memory').length;
  if (smCount + dynSmCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Review and Migrate Shared Memory Usage',
      priority: 'medium',
      estimatedEffort: (smCount + dynSmCount) > 10 ? 'days' : 'hours',
      reason: `${smCount} static and ${dynSmCount} dynamic shared memory declaration${dynSmCount > 1 ? 's' : ''}. Static shared memory maps directly; dynamic shared memory needs size-semantics verification.`,
      dependencies: ['Step 4: Convert Kernel Launch Syntax'],
      detectedItems: smCount + dynSmCount,
    });
  }

  // Step 7: Warp intrinsics
  const warpCount = getUniqueFeatures(allFeatures, ['warp_intrinsic']).length;
  if (warpCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Migrate Warp-Level Intrinsics',
      priority: 'high',
      estimatedEffort: warpCount > 5 ? 'days' : 'hours',
      reason: `${warpCount} unique warp intrinsic type${warpCount > 1 ? 's' : ''} used. Most __shfl* and __ballot* intrinsics work in HIP, but warp size (32 vs 64 on some AMD hardware) may require logic changes. __match_*_sync has no HIP equivalent.`,
      dependencies: ['Step 4: Convert Kernel Launch Syntax'],
      detectedItems: warpCount,
    });
  }

  // Step 8: CUDA Graphs
  const graphCount = getUniqueFeatures(allFeatures, ['cuda_graph']).length;
  if (graphCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Review CUDA Graph API Usage',
      priority: 'medium',
      estimatedEffort: graphCount > 10 ? 'weeks' : 'days',
      reason: `${graphCount} unique CUDA Graph API call${graphCount > 1 ? 's' : ''}. HIP graph support exists (ROCm 5.3+) but some graph node types (event record/wait, mem alloc/free, nested graphs) may not have direct equivalents.`,
      dependencies: ['Step 1: Replace CUDA Runtime APIs', 'Step 4: Convert Kernel Launch Syntax'],
      detectedItems: graphCount,
    });
  }

  // Step 9: Cooperative groups
  const cgCount = getUniqueFeatures(allFeatures, ['cooperative_group']).length;
  if (cgCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Migrate Cooperative Groups Usage',
      priority: 'medium',
      estimatedEffort: cgCount > 5 ? 'days' : 'hours',
      reason: `${cgCount} cooperative group feature${cgCount > 1 ? 's' : ''}. Basic cooperative groups (this_thread_block, tiled_partition) work in HIP. labeled_partition and binary_partition need verification.`,
      dependencies: ['Step 4: Convert Kernel Launch Syntax'],
      detectedItems: cgCount,
    });
  }

  // Step 10: WMMA
  const wmmaCount = getUniqueFeatures(allFeatures, ['wmma']).length;
  if (wmmaCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Replace WMMA / nvcuda::wmma with ROCm Matrix Core API',
      priority: 'high',
      estimatedEffort: wmmaCount > 5 ? 'weeks' : 'days',
      reason: `${wmmaCount} WMMA feature${wmmaCount > 1 ? 's' : ''}. nvcuda::wmma has no direct HIP equivalent. Migrate to rocWMMA, hipTensor, or manual matrix multiply. Significant rework required.`,
      dependencies: ['Step 4: Convert Kernel Launch Syntax'],
      detectedItems: wmmaCount,
    });
  }

  // Step 11: Texture references
  const texCount = getUniqueFeatures(allFeatures, ['texture_reference']).length;
  if (texCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Migrate Texture Reference and Object APIs',
      priority: 'medium',
      estimatedEffort: texCount > 10 ? 'days' : 'hours',
      reason: `${texCount} unique texture feature${texCount > 1 ? 's' : ''} used. Texture objects (cudaTextureObject_t) and texture references (texture<>) generally work in HIP but binding API may differ.`,
      dependencies: ['Step 1: Replace CUDA Runtime APIs'],
      detectedItems: texCount,
    });
  }

  // Step 12: Unknown symbols
  const unknownCount = countUnknownSymbols(allFeatures);
  if (unknownCount > 0) {
    steps.push({
      step: stepNumber++,
      title: 'Resolve Unknown / Unrecognized CUDA Symbols',
      priority: 'high',
      estimatedEffort: unknownCount > 10 ? 'days' : 'hours',
      reason: `${unknownCount} unrecognized CUDA symbol${unknownCount > 1 ? 's' : ''}. These do not match known patterns and require individual research to find the correct HIP equivalent or redesign approach.`,
      dependencies: ['Step 1: Replace CUDA Runtime APIs'],
      detectedItems: unknownCount,
    });
  }

  return steps;
}

// ────────────────────────────────────────────────────────
//  4. Manual Review Detection
// ────────────────────────────────────────────────────────

function collectManualReviewItems(features: DetectedFeature[]): ManualReviewItem[] {
  const reviewFeatures = features.filter(f => f.requiresManualReview);

  // Group by feature name
  const grouped = new Map<string, DetectedFeature[]>();
  for (const feat of reviewFeatures) {
    const key = feat.feature;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(feat);
  }

  const items: ManualReviewItem[] = [];

  for (const [featureName, occurrences] of grouped) {
    const first = occurrences[0];
    const lineNumbers = [...new Set(occurrences.map(o => o.line))].sort((a, b) => a - b);

    const reason = buildReviewReason(featureName, first.category);
    const recommendedAction = buildReviewAction(featureName, first.category, first.suggestion);

    items.push({
      feature: featureName,
      category: first.category,
      severity: first.severity,
      lineNumbers,
      reason,
      recommendedAction,
      occurrences: occurrences.length,
    });
  }

  // Sort by severity (errors first, then warnings, then info)
  items.sort((a, b) => {
    const sevOrder: Record<string, number> = { error: 0, warning: 1, info: 2 };
    return (sevOrder[a.severity] ?? 2) - (sevOrder[b.severity] ?? 2);
  });

  return items;
}

function buildReviewReason(feature: string, category: string): string {
  const reasons: Record<string, Record<string, string>> = {
    cuda_graph: {
      default: 'CUDA Graph APIs have partial HIP support (ROCm 5.3+). Some graph node types may not have direct equivalents.',
    },
    wmma: {
      default: 'nvcuda::wmma has no direct HIP equivalent. Must migrate to rocWMMA, hipTensor, or manual matrix core operations.',
    },
    tensorrt: {
      default: 'TensorRT has no HIP equivalent. Requires architectural redesign using MIGraphX, ONNX Runtime ROCm backend, or alternative inference solution.',
    },
    texture_reference: {
      default: 'Texture references and objects generally work in HIP but binding APIs may behave differently. Manual verification recommended.',
    },
    warp_intrinsic: {
      default: 'Warp intrinsics work in HIP but AMD warp size (64 vs 32) may require logic changes for correctness.',
    },
    cooperative_group: {
      default: 'Cooperative groups have nuanced HIP support. Advanced partitioning (labeled, binary) needs verification.',
    },
    memory_api: {
      default: 'Memory API requires manual verification for correct parameter mapping and behavior.',
    },
    stream: {
      default: 'Stream behavior (especially callbacks and attach) needs verification on ROCm.',
    },
  };

  return reasons[category]?.default ?? `Feature '${feature}' (${category}) requires manual engineering review to confirm correct HIP migration.`;
}

function buildReviewAction(feature: string, category: string, suggestion?: string): string {
  const actions: Record<string, string> = {
    cuda_graph: 'Search for the equivalent hipGraph* API in ROCm documentation. For node types without direct equivalents, consider refactoring to sequential kernel launches with stream synchronization.',
    wmma: 'Replace with rocWMMA API or restructure to use rocBLAS level-3 operations. For small matrices, manual tiling with regular tensor core operations may be required.',
    tensorrt: 'Evaluate MIGraphX for inference workloads or ONNX Runtime with ROCm execution provider. Plan for a phased architecture redesign with functional parity verification.',
    texture_reference: 'Verify each texture object/reference binding against HIP documentation. Test texture sampling behavior — address modes and filtering may differ subtly between CUDA and HIP.',
    warp_intrinsic: 'Test each intrinsic on target AMD hardware. For warp-size-dependent code, add explicit warp-size checks or use portable patterns that work with both 32 and 64 thread warps.',
  };

  if (suggestion) {
    return `${actions[category] ?? `Review and test the HIP equivalent. Suggested mapping: ${suggestion}`}`;
  }

  return actions[category] ?? 'Research the HIP equivalent in ROCm documentation and test for functional correctness.';
}

// ────────────────────────────────────────────────────────
//  5. Summary + Compatibility
// ────────────────────────────────────────────────────────

function buildCompatibilitySummary(features: DetectedFeature[]): CompatibilitySummary {
  const runtimeFeatures = features.filter(f => f.category === 'runtime_api');
  const runtimeApiNames = new Set(runtimeFeatures.map(f => f.feature));

  return {
    runtimeApiCount: runtimeApiNames.size,
    kernelCount: countKernelLaunches(features),
    libraryTypes: detectLibraries(features),
    unknownSymbolCount: countUnknownSymbols(features),
    requiresManualReview: features.some(f => f.requiresManualReview),
    totalFeaturesToMigrate: features.length,
  };
}

// ────────────────────────────────────────────────────────
//  Public API — Entry Point
// ────────────────────────────────────────────────────────

/**
 * Generate a complete Migration Assessment from the static CUDA source analysis.
 *
 * @param analysis  The output of `analyzeSource()` from the source-analyzer module.
 * @returns         A structured MigrationAssessment object.
 */
export function generateMigrationAssessment(analysis: SourceAnalysisResult): MigrationAssessment {
  const { features } = analysis;

  // 1. Migration Difficulty
  const difficulty = assessDifficulty(features);

  // 2. ROCm Readiness
  const readiness = assessRocmReadiness(features, difficulty.score);

  // 3. Migration Roadmap
  const roadmap = generateRoadmap(features);

  // 4. Manual Review Detection
  const manualReviewItems = collectManualReviewItems(features);

  // 5. Compatibility Summary
  const compatibilitySummary = buildCompatibilitySummary(features);

  return {
    summary: {
      readinessScore: readiness.overall,
      migrationDifficulty: difficulty,
      roadmap,
      compatibilitySummary,
      manualReviewItems,
    },
  };
}
