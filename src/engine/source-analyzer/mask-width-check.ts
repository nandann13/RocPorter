/**
 * Mask-width check for warp-sync intrinsics.
 *
 * On AMD (wavefront = 64 threads), __shfl_*_sync / __any_sync / __all_sync /
 * __ballot_sync require the mask argument to be a 64-bit integer type.
 * CUDA code commonly declares the mask as a plain `unsigned` (32-bit),
 * matching NVIDIA's 32-thread warp — that code will FAIL TO COMPILE on
 * HIP with a hard static_assert error, not just behave sub-optimally.
 *
 * Verified against a real ROCm 7.2.1 / hipcc compile on gfx1100 hardware:
 *
 *   error: static assertion failed due to requirement
 *   'sizeof(unsigned int) == 8': The mask must be a 64-bit integer.
 *
 * This is a source-level static check: it looks for the declaration of the
 * variable passed as the mask argument and inspects its declared type.
 */

import type { DetectedFeature } from './types';

const SYNC_FUNCTIONS = [
  '__shfl_sync',
  '__shfl_down_sync',
  '__shfl_up_sync',
  '__shfl_xor_sync',
  '__ballot_sync',
  '__any_sync',
  '__all_sync',
] as const;

const SIXTY_FOUR_BIT_TYPES = new Set([
  'uint64_t',
  'unsigned long long',
  'unsigned long long int',
  'int64_t',
  'long long',
]);

const THIRTY_TWO_BIT_TYPES = new Set([
  'unsigned',
  'unsigned int',
  'uint32_t',
  'int',
  'int32_t',
]);

// Matches: <type> <name> = ... ; — captures the declared type and variable name
// e.g. "unsigned mask = __activemask();" or "uint64_t mask = __activemask();"
const DECL_RE =
  /\b(unsigned long long int|unsigned long long|unsigned int|uint64_t|uint32_t|int64_t|int32_t|long long|unsigned|int)\s+(\w+)\s*=/g;

// Matches a call to one of the sync functions and captures its first argument
function maskArgRegexFor(fnName: string): RegExp {
  return new RegExp(`\\b${fnName}\\s*\\(\\s*(\\w+)\\s*,`, 'g');
}

const VALIDATED_ERROR_MESSAGE =
  'Mask must be 64-bit on AMD (uint64_t) — 32-bit CUDA masks will fail to ' +
  'compile with a static_assert error (verified: sizeof(unsigned int) == 8 ' +
  'assertion failure on real hipcc / gfx1100). Change to uint64_t mask.';

/**
 * Scan the full source for mask-variable declarations, then check every
 * warp-sync call's mask argument against the declared width.
 *
 * Returns feature entries to be MERGED IN to the analyzer's normal output
 * (in addition to the base warp_intrinsic entries already produced by
 * patterns.ts — this does not replace them, it adds a more specific,
 * higher-severity finding when the 32-bit-mask bug is present).
 */
export function checkMaskWidth(source: string): DetectedFeature[] {
  const lines = source.split('\n');
  const extra: DetectedFeature[] = [];

  // IMPORTANT: this is a single top-down pass, not "collect all declarations
  // then check all usages". Different kernels/functions commonly reuse the
  // same variable name (e.g. "mask") — if we built a whole-file map first, a
  // later declaration would silently overwrite an earlier one and hide a
  // real bug in the earlier function. Walking top-down and checking each
  // sync call against whatever "mask" resolves to AT THAT POINT in the file
  // mirrors normal C++ scoping close enough for a per-function kernel body
  // (each __global__ function starts a fresh block, and this resets on
  // brace-depth 0 below), without needing a full parser.
  const declaredType = new Map<string, string>();
  let braceDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const lineNumber = i + 1;
    const line = lines[i];

    // Reset tracked declarations whenever we return to top-level scope
    // (i.e. between kernel/function bodies), so identically-named mask
    // variables in different kernels never leak into each other.
    const opens = (line.match(/{/g) || []).length;
    const closes = (line.match(/}/g) || []).length;
    const wasTopLevel = braceDepth === 0;
    braceDepth += opens - closes;
    if (wasTopLevel && braceDepth === 0) {
      declaredType.clear();
    }

    DECL_RE.lastIndex = 0;
    let dm: RegExpExecArray | null;
    while ((dm = DECL_RE.exec(line)) !== null) {
      const [, type, varName] = dm;
      declaredType.set(varName, type);
    }

    for (const fn of SYNC_FUNCTIONS) {
      const re = maskArgRegexFor(fn);
      let m: RegExpExecArray | null;
      while ((m = re.exec(line)) !== null) {
        const maskVar = m[1];
        const type = declaredType.get(maskVar);

        if (type && THIRTY_TWO_BIT_TYPES.has(type)) {
          extra.push({
            feature: `${fn}:mask-width`,
            category: 'warp_intrinsic',
            line: lineNumber,
            match: m[0],
            severity: 'error',
            requiresManualReview: true,
            suggestion: VALIDATED_ERROR_MESSAGE,
          });
        }
        // If the type is already 64-bit (or unknown/not statically resolvable),
        // we deliberately do NOT add a finding here — the base warp_intrinsic
        // "verify warp size" info/warning entry from patterns.ts already covers
        // that case, and we don't want to falsely escalate correct code.
      }
    }
  }

  return extra;
}
