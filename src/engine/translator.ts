/**
 * CUDA → HIP Source Translator.
 *
 * Transforms CUDA source code to equivalent HIP code using deterministic,
 * rule-based replacements.  No AI or LLM is used — every transformation
 * comes from a lookup table.
 *
 * Pipeline:
 *   1. Parse each line for includes, kernel launches, and CUDA identifiers
 *   2. Apply header replacements
 *   3. Convert kernel launches (<<<...>>> → hipLaunchKernelGGL)
 *   4. Replace known CUDA runtime API symbols with HIP equivalents
 *   5. Replace known library symbols (CURAND, etc.) with HIP equivalents
 *   6. Collect any unknown cuda-prefixed / curand-prefixed symbols as unresolved
 */

import type { TranslateResult, TranslationRecord, UnresolvedSymbol } from './types';
import {
  extractInclude,
  extractKernelLaunch,
  findAllCudaIdentifiers,
  isInsideString,
  splitSource,
} from './parser';
import {
  lookupRuntimeApi,
  lookupHeader,
  isCudaRuntimeSymbol,
} from './mappings';
import { lookupLibrarySymbol, isLibrarySymbol } from './libraryMappings';

// ── Main Entry Point ──

/**
 * Translate a CUDA source string to HIP.
 *
 * @param source  Raw CUDA source code (text)
 * @returns       TranslateResult containing the translated source,
 *                a list of every transformation applied, and a list
 *                of symbols that could not be resolved.
 */
export function translateCudaSource(source: string): TranslateResult {
  const transformations: TranslationRecord[] = [];
  const unresolved: UnresolvedSymbol[] = [];

  const lines = splitSource(source);
  const translatedLines: string[] = [];

  // Track which lines have been consumed by multi-line patterns (kernel launches)
  const consumedLines = new Set<number>();

  for (let i = 0; i < lines.length; i++) {
    // Skip lines already consumed by a multi-line replacement
    if (consumedLines.has(i)) continue;

    let line = lines[i];

    // ── Step 1: Check for kernel launch ──
    const kernelLaunch = extractKernelLaunch(lines, i);
    if (kernelLaunch) {
      const hipLine = buildHipLaunchKernelGGL(kernelLaunch);
      translatedLines.push(hipLine);

      // Mark consumed lines
      for (let j = kernelLaunch.startLine; j <= kernelLaunch.endLine; j++) {
        consumedLines.add(j);
      }

      transformations.push({
        original: kernelLaunch.fullMatch,
        replacement: hipLine,
        line: kernelLaunch.startLine + 1, // 1-based for user clarity
        category: 'kernel_launch',
      });

      continue;
    }

    // ── Step 2: Check for header include ──
    const includeInfo = extractInclude(line, i);
    if (includeInfo) {
      const hipHeader = lookupHeader(includeInfo.header);
      if (hipHeader) {
        const hipInclude = line.replace(includeInfo.header, hipHeader);
        translatedLines.push(hipInclude);

        transformations.push({
          original: includeInfo.header,
          replacement: hipHeader,
          line: i + 1,
          category: 'header',
        });
        continue;
      }

      // Also check library headers
      const libHeader = lookupLibrarySymbol(includeInfo.header);
      if (libHeader) {
        const hipInclude = line.replace(includeInfo.header, libHeader);
        translatedLines.push(hipInclude);

        transformations.push({
          original: includeInfo.header,
          replacement: libHeader,
          line: i + 1,
          category: 'device_library',
        });
        continue;
      }

      // No header mapping — pass through unchanged
      translatedLines.push(line);
      continue;
    }

    // ── Step 3: Scan for CUDA / library identifiers ──
    const identifiers = findAllCudaIdentifiers(line);

    if (identifiers.length === 0) {
      // No CUDA content — pass through unchanged
      translatedLines.push(line);
      continue;
    }

    // Process identifiers right-to-left so we don't invalidate positions
    const sortedIdentifiers = [...identifiers].sort((a, b) => b.start - a.start);

    for (const ident of sortedIdentifiers) {
      const { name, start, end } = ident;

      // Skip identifiers inside string literals
      if (isInsideString(line, start)) continue;

      // Check runtime API map
      const hipRuntime = lookupRuntimeApi(name);
      if (hipRuntime) {
        line = line.slice(0, start) + hipRuntime + line.slice(end);
        transformations.push({
          original: name,
          replacement: hipRuntime,
          line: i + 1,
          category: 'runtime_api',
        });
        continue;
      }

      // Check library symbol map (CURAND, etc.)
      const hipLibrary = lookupLibrarySymbol(name);
      if (hipLibrary) {
        line = line.slice(0, start) + hipLibrary + line.slice(end);
        transformations.push({
          original: name,
          replacement: hipLibrary,
          line: i + 1,
          category: 'device_library',
        });
        continue;
      }

      // Symbol starts with cuda or curand but has no mapping → unresolved
      if (isCudaRuntimeSymbol(name) || isLibrarySymbol(name)) {
        // Only record once per unique symbol per line
        const alreadyReported = unresolved.some(
          (u) => u.symbol === name && u.line === i + 1,
        );
        if (!alreadyReported) {
          unresolved.push({
            symbol: name,
            line: i + 1,
            reason: 'No deterministic HIP equivalent found.',
          });
        }
      }
    }

    translatedLines.push(line);
  }

  return {
    translatedSource: translatedLines.join('\n'),
    transformations,
    unresolved,
  };
}

// ── Kernel Launch Conversion ──

/**
 * Build a `hipLaunchKernelGGL(...)` call from extracted kernel launch info.
 *
 * Converts:
 *   kernelName<<<grid, block, sharedMem, stream>>>(arg1, arg2)
 * to:
 *   hipLaunchKernelGGL(kernelName, grid, block, sharedMem, stream, arg1, arg2)
 *
 * The sharedMem and stream parameters are optional in CUDA syntax;
 * if absent they are omitted from the hipLaunchKernelGGL call as well.
 */
function buildHipLaunchKernelGGL(launch: {
  kernelName: string;
  gridDim: string;
  blockDim: string;
  sharedMem: string | null;
  stream: string | null;
  args: string[];
}): string {
  const parts: string[] = [
    launch.kernelName,
    launch.gridDim,
    launch.blockDim,
  ];

  if (launch.sharedMem !== null) {
    parts.push(launch.sharedMem);
  }

  if (launch.stream !== null) {
    parts.push(launch.stream);
  }

  // Append the original arguments
  parts.push(...launch.args);

  return `hipLaunchKernelGGL(${parts.join(', ')});`;
}

// ── Convenience Export ──

/**
 * Alias for translateCudaSource — the single entry point to the engine.
 */
export { translateCudaSource as translate };